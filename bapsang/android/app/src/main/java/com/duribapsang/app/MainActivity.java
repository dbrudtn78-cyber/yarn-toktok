package com.duribapsang.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.AlarmClock;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/**
 * The whole app is the web page in assets/. It is served from a private https address so that localStorage behaves
 * exactly as in a browser. {@link Updater} fetches a newer page (new recipes, fixes) from GitHub, which is then
 * served from the same private address, so saved data stays where it is, and works offline from then on.
 * The first page uses no network at all, but a later one may (a video inside a recipe, pictures), so requests to
 * other https sites are let through. Links that leave the app (YouTube) open in the phone's own apps.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int BG = Color.rgb(0xF3, 0xF5, 0xEE);
    private static final int PICK_FILE = 7;

    private static final long RECHECK_MS = 15 * 60 * 1000L;
    private static final int FIRST_WAIT_MS = 2500;

    private WebView web;
    private OnBackInvokedCallback backCallback;
    private Updater updater;
    private ValueCallback<Uri[]> fileCallback;
    private FrameLayout root;
    private View fullView;
    private WebChromeClient.CustomViewCallback fullCallback;
    private WebChromeClient chrome;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final CountDownLatch firstCheck = new CountDownLatch(1);
    private volatile boolean firstServe = true;
    private volatile String servedStamp;
    private long lastCheck;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Window w = getWindow();

        String urls = BuildConfig.UPDATE_URLS;
        if (!urls.isEmpty()) {
            updater = new Updater(new File(getFilesDir(), "web"), urls.split(","), BuildConfig.VERSION_CODE, () -> readAsset("index.html"));
            updater.resetIfAppChanged();
            lastCheck = System.currentTimeMillis();
            io.execute(() -> {
                updater.check(4000, 10000);
                firstCheck.countDown();
                tellPageIfNewer();
            });
        } else {
            firstCheck.countDown();
        }

        root = new FrameLayout(this);
        root.setBackgroundColor(BG);
        web = new WebView(this);
        web.setBackgroundColor(BG);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);

        // draw under the system bars and keep the page clear of them and of the keyboard
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(light, light);
            }
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets b = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            });
        }

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100); // the layout is made for one size; the phone's font scale would break it
        s.setSupportZoom(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true); // an embedded video player needs its own cookies
        web.addJavascriptInterface(new Bridge(), "AndroidApp");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (!HOST.equals(u.getHost())) return null; // another site: the WebView loads it from the network
                String path = u.getPath();
                if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
                if (path.equals("/index.html")) {
                    // on launch, give the update check a moment so a new version opens straight away
                    if (firstServe) {
                        firstServe = false;
                        try { firstCheck.await(FIRST_WAIT_MS, TimeUnit.MILLISECONDS); } catch (InterruptedException ignored) { }
                    }
                    try {
                        byte[] b = updater != null ? updater.current() : readAsset("index.html");
                        servedStamp = Updater.stampOf(b);
                        return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(b));
                    } catch (IOException e) {
                        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
                    }
                }
                try {
                    InputStream in = getAssets().open(path.substring(1));
                    String mime = mimeOf(path);
                    return new WebResourceResponse(mime, mime.startsWith("text/") ? "utf-8" : null, in);
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
                }
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                // a newer page that arrived while this one was still loading
                if (updater != null && firstCheck.getCount() == 0) io.execute(MainActivity.this::tellPageIfNewer);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (HOST.equals(u.getHost()) || !req.isForMainFrame()) return false; // a frame inside the page may load a video
                openOutside(u.toString());
                return true;
            }
        });

        // lets a page's file input pick a picture and a video go full screen (neither is used by the first version of the page)
        chrome = new WebChromeClient() {
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (fullView != null) { callback.onCustomViewHidden(); return; }
                fullView = view;
                fullCallback = callback;
                root.addView(view, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
                web.setVisibility(View.GONE);
            }

            @Override
            public void onHideCustomView() {
                if (fullView == null) return;
                root.removeView(fullView);
                fullView = null;
                web.setVisibility(View.VISIBLE);
                if (fullCallback != null) fullCallback.onCustomViewHidden();
                fullCallback = null;
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                try {
                    startActivityForResult(Intent.createChooser(i, null), PICK_FILE);
                } catch (RuntimeException e) {
                    fileCallback = null;
                    callback.onReceiveValue(null);
                }
                return true;
            }
        };
        web.setWebChromeClient(chrome);

        if (Build.VERSION.SDK_INT >= 33) {
            backCallback = this::handleBack;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, backCallback);
        }

        web.loadUrl("https://" + HOST + "/index.html");
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK_FILE || fileCallback == null) return;
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        fileCallback.onReceiveValue(u == null ? null : new Uri[] { u });
        fileCallback = null;
    }

    private byte[] readAsset(String name) throws IOException {
        return Updater.readAll(getAssets().open(name), Updater.MAX);
    }

    /** Only ordinary web links leave the app, and only in the phone's own apps (YouTube, the browser). */
    private boolean openOutside(String url) {
        if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    /** A newer page arrived while an older one is open: the page offers to switch over. */
    private void tellPageIfNewer() {
        String shown = servedStamp, now;
        try { now = Updater.stampOf(updater.current()); } catch (IOException e) { return; }
        if (shown == null || now == null || now.compareTo(shown) <= 0) return;
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.__newVersion&&window.__newVersion()", null); });
    }

    private static String mimeOf(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }

    /** Back closes what is open in the page first; otherwise the app goes to the background and keeps its place. */
    private void handleBack() {
        if (fullView != null) { chrome.onHideCustomView(); return; }
        web.evaluateJavascript("window.__back?window.__back():false", value -> {
            if (!"true".equals(value)) moveTaskToBack(true);
        });
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBack();
    }

    @Override
    protected void onPause() {
        TimerAlarm.appOnScreen = false;
        web.evaluateJavascript("window.__save&&window.__save()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        TimerAlarm.appOnScreen = true;
        web.onResume();
        long now = System.currentTimeMillis();
        if (updater != null && now - lastCheck > RECHECK_MS) {
            lastCheck = now;
            io.execute(() -> { if (updater.check(4000, 10000)) tellPageIfNewer(); });
        }
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= 33 && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
        }
        io.shutdownNow();
        web.destroy();
        web = null;
        super.onDestroy();
    }

    /** What the page may ask of the phone. */
    private class Bridge {
        /** Version of this list, so a newer page can tell what an older app can do. */
        @JavascriptInterface
        public int level() {
            return 1;
        }

        /**
         * Cooking timer: rings in this many seconds if the app is not on screen by then (the page rings by itself when it is).
         * A new call replaces the earlier timer. The first call asks for permission to show notifications.
         */
        @JavascriptInterface
        public boolean alarm(int seconds, String label) {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> {
                    try { requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, 1); } catch (RuntimeException ignored) { }
                });
            }
            String l = label == null ? "" : label.length() > 80 ? label.substring(0, 80) : label;
            return TimerAlarm.set(getApplicationContext(), Math.min(seconds, 86400), l);
        }

        /** False when the phone will not show (or sound) this app's notifications, so the timer cannot ring off screen. */
        @JavascriptInterface
        public boolean notifyAllowed() {
            NotificationManager nm = getSystemService(NotificationManager.class);
            return nm != null && nm.areNotificationsEnabled();
        }

        @JavascriptInterface
        public void cancelAlarm() {
            TimerAlarm.cancel(getApplicationContext());
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            int d = Math.max(1, Math.min(ms, 1000));
            v.vibrate(VibrationEffect.createOneShot(d, VibrationEffect.DEFAULT_AMPLITUDE));
        }

        /** Keeps the screen on while cooking. */
        @JavascriptInterface
        public void keepAwake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** Hands text (the shopping list) to the phone's share sheet. */
        @JavascriptInterface
        public void share(String text) {
            if (text == null || text.isEmpty()) return;
            String t = text.length() > 20000 ? text.substring(0, 20000) : text;
            runOnUiThread(() -> {
                try {
                    startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), null));
                } catch (RuntimeException ignored) { }
            });
        }

        @JavascriptInterface
        public boolean openUrl(String url) {
            return openOutside(url);
        }

        /** Starts a timer in the phone's clock app, which rings even while another app is open. */
        @JavascriptInterface
        public boolean setTimer(int seconds, String label) {
            Intent i = new Intent(AlarmClock.ACTION_SET_TIMER)
                    .putExtra(AlarmClock.EXTRA_LENGTH, Math.max(1, Math.min(seconds, 86400)))
                    .putExtra(AlarmClock.EXTRA_MESSAGE, label == null ? "" : label.length() > 60 ? label.substring(0, 60) : label)
                    .putExtra(AlarmClock.EXTRA_SKIP_UI, true)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try {
                startActivity(i);
                return true;
            } catch (RuntimeException e) {
                return false;
            }
        }
    }
}

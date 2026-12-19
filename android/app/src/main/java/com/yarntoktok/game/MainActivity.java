package com.yarntoktok.game;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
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
 * The whole game is the web page in assets/. It is served from a private https address so that
 * localStorage and the level-making worker behave exactly as in a browser. The page itself never goes to the network;
 * only {@link Updater} does, to fetch a newer game page from GitHub, which is then served from the same private address
 * (so saved progress stays where it is) and works offline from then on.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int BG = Color.rgb(0xFF, 0xD3, 0xDE);

    private static final long RECHECK_MS = 15 * 60 * 1000L;
    private static final int FIRST_WAIT_MS = 2500;

    private WebView web;
    private OnBackInvokedCallback backCallback;
    private Updater updater;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final CountDownLatch firstCheck = new CountDownLatch(1);
    private volatile boolean firstServe = true;
    private volatile String servedStamp;
    private long lastCheck;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Window w = getWindow();

        String repo = BuildConfig.UPDATE_REPO;
        if (!repo.isEmpty()) {
            String owner = repo.substring(0, repo.indexOf('/')), name = repo.substring(repo.indexOf('/') + 1);
            updater = new Updater(new File(getFilesDir(), "web"), new String[] {
                    "https://raw.githubusercontent.com/" + repo + "/main/index.html",
                    "https://" + owner.toLowerCase() + ".github.io/" + name + "/index.html" },
                    BuildConfig.VERSION_CODE, () -> readAsset("index.html"));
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

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BG);
        web = new WebView(this);
        web.setBackgroundColor(BG);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false); // no text-selection or copy menu on a long press
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);

        // draw under the system bars and keep the page clear of them
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(light, light);
            }
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets b = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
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
        web.addJavascriptInterface(new Bridge(), "AndroidApp");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (!HOST.equals(u.getHost())) {
                    // the game is fully offline: refuse anything that is not one of its own files
                    return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
                }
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
                return !HOST.equals(req.getUrl().getHost());
            }
        });

        if (Build.VERSION.SDK_INT >= 33) {
            backCallback = this::handleBack;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, backCallback);
        }

        web.loadUrl("https://" + HOST + "/index.html");
    }

    private byte[] readAsset(String name) throws IOException {
        return Updater.readAll(getAssets().open(name), Updater.MAX);
    }

    /** A newer page arrived while an older one is open: the page switches over at its next level change. */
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

    /** Back closes the open window or the magnet first; otherwise the game goes to the background and keeps its place. */
    private void handleBack() {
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
        web.evaluateJavascript("window.__save&&window.__save()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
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

    /** What the page may ask of the phone: a short vibration. */
    private class Bridge {
        @JavascriptInterface
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            int d = Math.max(1, Math.min(ms, 200));
            v.vibrate(VibrationEffect.createOneShot(d, VibrationEffect.DEFAULT_AMPLITUDE));
        }
    }
}

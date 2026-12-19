package com.yarntoktok.game;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Keeps a downloaded copy of the game page that is newer than the one inside the app.
 * A page is accepted only if it is a whole game page and its build stamp is later than the one in use,
 * so a stale web cache or a Wi-Fi login page can never replace a good game.
 * Plain Java (no Android classes) so it can be tested on a desktop JVM.
 */
final class Updater {
    interface Source { byte[] read() throws IOException; }

    static final int MAX = 8 << 20;
    private static final Pattern STAMP = Pattern.compile("<meta name=\"yarn-toktok-build\" content=\"(\\d{14})\">");

    private final File dir;
    private final String[] urls;
    private final long appVersion;
    private final Source bundled;
    private final Object lock = new Object();

    Updater(File dir, String[] urls, long appVersion, Source bundled) {
        this.dir = dir;
        this.urls = urls;
        this.appVersion = appVersion;
        this.bundled = bundled;
    }

    File page() { return new File(dir, "index.html"); }

    /** A new app install carries its own newer page: forget what was downloaded for the old one. */
    void resetIfAppChanged() {
        synchronized (lock) {
            File v = new File(dir, "app-version");
            String want = Long.toString(appVersion);
            String have = null;
            try { have = new String(readAll(new FileInputStream(v), 64), StandardCharsets.UTF_8).trim(); } catch (IOException ignored) { }
            if (want.equals(have)) return;
            page().delete();
            dir.mkdirs();
            try (FileOutputStream o = new FileOutputStream(v)) { o.write(want.getBytes(StandardCharsets.UTF_8)); } catch (IOException ignored) { }
        }
    }

    /** The page to show now: the downloaded copy if there is a valid one, otherwise the one in the app. */
    byte[] current() throws IOException {
        synchronized (lock) {
            File f = page();
            if (f.isFile()) {
                try {
                    byte[] b = readAll(new FileInputStream(f), MAX);
                    if (stampOf(b) != null) return b;
                } catch (IOException ignored) { }
                f.delete();
            }
        }
        return bundled.read();
    }

    /** Tries each address in turn; returns true if a newer page was saved. Never throws. */
    boolean check(int connectMs, int readMs) {
        String have;
        try { have = stampOf(current()); } catch (IOException e) { have = null; }
        if (have == null) have = "";
        for (String u : urls) {
            byte[] b;
            try { b = download(u, connectMs, readMs); } catch (IOException | RuntimeException e) { continue; }
            String got = stampOf(b);
            if (got == null) continue;              // not a game page (error page, Wi-Fi login...): try the next address
            if (got.compareTo(have) <= 0) return false;   // up to date (or this copy is older): nothing to do
            synchronized (lock) {
                try {
                    dir.mkdirs();
                    File tmp = new File(dir, "index.html.part");
                    try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(b); o.getFD().sync(); }
                    if (!tmp.renameTo(page())) { tmp.delete(); return false; }
                    return true;
                } catch (IOException e) {
                    return false;
                }
            }
        }
        return false;
    }

    /** The build stamp of a complete game page, or null if this is not one. */
    static String stampOf(byte[] b) {
        if (b == null || b.length < 20000 || b.length > MAX) return null;
        String s = new String(b, StandardCharsets.UTF_8);
        if (!s.startsWith("<!DOCTYPE html>") || !s.trim().endsWith("</html>") || !s.contains("<script id=\"gen\"")) return null;
        Matcher m = STAMP.matcher(s);
        return m.find() ? m.group(1) : null;
    }

    private static byte[] download(String u, int connectMs, int readMs) throws IOException {
        String sep = u.contains("?") ? "&" : "?";
        HttpURLConnection c = (HttpURLConnection) new URL(u + sep + "t=" + System.currentTimeMillis()).openConnection();
        try {
            c.setConnectTimeout(connectMs);
            c.setReadTimeout(readMs);
            c.setUseCaches(false);
            c.setInstanceFollowRedirects(true);
            c.setRequestProperty("Cache-Control", "no-cache");
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            return readAll(c.getInputStream(), MAX);
        } finally {
            c.disconnect();
        }
    }

    static byte[] readAll(InputStream in, int max) throws IOException {
        try (InputStream i = in) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = i.read(buf)) > 0) {
                o.write(buf, 0, n);
                if (o.size() > max) throw new IOException("too big");
            }
            return o.toByteArray();
        }
    }
}

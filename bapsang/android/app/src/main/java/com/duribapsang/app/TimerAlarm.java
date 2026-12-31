package com.duribapsang.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;

/**
 * The cooking timer's safety net. The page counts down and rings by itself while it is on screen; this rings
 * (a notification with the alarm sound) when the time is up and the app is NOT on screen, for example while a
 * recipe video is playing in another app or the phone is locked.
 */
public class TimerAlarm extends BroadcastReceiver {
    private static final String CHANNEL = "timer";
    private static final int ID = 1;
    private static final long GIVE_UP_MS = 10 * 60 * 1000L;

    /** True while the page is on screen and can ring by itself. */
    static volatile boolean appOnScreen;

    private static PendingIntent pending(Context c, String label) {
        Intent i = new Intent(c, TimerAlarm.class).setAction("com.duribapsang.app.TIMER");
        if (label != null) i.putExtra("label", label);
        return PendingIntent.getBroadcast(c, ID, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void channel(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, c.getString(R.string.timer_channel), NotificationManager.IMPORTANCE_HIGH);
        Uri sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (sound == null) sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        ch.setSound(sound, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[] { 0, 600, 300, 600, 300, 600 });
        nm.createNotificationChannel(ch);
    }

    /** Rings in this many seconds unless cancelled. Replaces a timer set earlier. Returns false if it could not be set. */
    static boolean set(Context c, int seconds, String label) {
        try {
            channel(c);
            AlarmManager am = c.getSystemService(AlarmManager.class);
            if (am == null) return false;
            long at = SystemClock.elapsedRealtime() + Math.max(1, seconds) * 1000L;
            PendingIntent pi = pending(c, label);
            boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
            if (exact) am.setExactAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, at, pi);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    static void cancel(Context c) {
        try {
            AlarmManager am = c.getSystemService(AlarmManager.class);
            if (am != null) am.cancel(pending(c, null));
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm != null) nm.cancel(ID);
        } catch (RuntimeException ignored) { }
    }

    @Override
    public void onReceive(Context c, Intent in) {
        if (appOnScreen) return; // the page is ringing by itself
        try {
            channel(c);
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm == null) return;
            String label = in.getStringExtra("label");
            Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            Notification n = new Notification.Builder(c, CHANNEL)
                    .setSmallIcon(R.drawable.ic_stat_timer)
                    .setContentTitle(c.getString(R.string.timer_done))
                    .setContentText(label == null || label.isEmpty() ? c.getString(R.string.app_name) : label)
                    .setCategory(Notification.CATEGORY_ALARM)
                    .setVisibility(Notification.VISIBILITY_PUBLIC)
                    .setAutoCancel(true)
                    .setTimeoutAfter(GIVE_UP_MS)
                    .setContentIntent(PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
                    .build();
            n.flags |= Notification.FLAG_INSISTENT; // keeps ringing until the notification is opened or swiped away
            nm.notify(ID, n);
        } catch (RuntimeException ignored) { }
    }
}

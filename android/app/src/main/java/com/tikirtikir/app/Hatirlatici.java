package com.tikirtikir.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/** Hatırlatmaları telefona kurar. Uygulama kapalıyken ve telefon yeniden başlayınca da çalışır. */
public class Hatirlatici extends BroadcastReceiver {
    static final String KANAL = "odemeler";
    private static final int EN_COK = 100;

    static SharedPreferences depo(Context c) { return c.getSharedPreferences("hatirlatma", Context.MODE_PRIVATE); }

    static void kanal(Context c) {
        NotificationChannel k = new NotificationChannel(KANAL, "Ödeme ve deneme hatırlatmaları", NotificationManager.IMPORTANCE_DEFAULT);
        c.getSystemService(NotificationManager.class).createNotificationChannel(k);
    }

    private static PendingIntent niyet(Context c, int i, JSONObject o) {
        Intent n = new Intent(c, Hatirlatici.class).setAction("com.tikirtikir.app.HATIRLAT." + i);
        if (o != null) n.putExtra("id", o.optString("id")).putExtra("title", o.optString("title")).putExtra("body", o.optString("body"));
        return PendingIntent.getBroadcast(c, i, n, PendingIntent.FLAG_IMMUTABLE | (o == null ? PendingIntent.FLAG_NO_CREATE : PendingIntent.FLAG_UPDATE_CURRENT));
    }

    static synchronized void kur(Context c, String json) {
        try {
            JSONArray a = new JSONArray(json);
            depo(c).edit().putString("plan", json).apply();
            AlarmManager m = c.getSystemService(AlarmManager.class);
            long simdi = System.currentTimeMillis();
            for (int i = 0; i < EN_COK; i++) {
                PendingIntent eski = niyet(c, i, null);
                if (eski != null) { m.cancel(eski); eski.cancel(); }
                if (i >= a.length()) continue;
                JSONObject o = a.getJSONObject(i);
                if (o.getLong("at") > simdi) m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, o.getLong("at"), niyet(c, i, o));
            }
        } catch (Exception e) { android.util.Log.w("Tikir", "Hatırlatmalar kurulamadı", e); }
    }

    @Override public void onReceive(Context c, Intent n) {
        String t = n.getStringExtra("title");
        if (t == null) { kur(c, depo(c).getString("plan", "[]")); return; }
        kanal(c);
        String id = n.getStringExtra("id"), b = n.getStringExtra("body");
        int no = (t + b).hashCode();
        Intent ac = new Intent(c, MainActivity.class).setAction("com.tikirtikir.app.AC." + no).putExtra("kayit", id).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        Notification x = new Notification.Builder(c, KANAL).setSmallIcon(R.drawable.bildirim).setColor(0xFF0A7346)
            .setContentTitle(t).setContentText(b).setStyle(new Notification.BigTextStyle().bigText(b)).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c, no, ac, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT)).build();
        c.getSystemService(NotificationManager.class).notify(no, x); // izin yoksa sistem göstermez
    }
}

package com.tikirtikir.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Ana ekran widget'ı. Veriyi uygulama yazar, gün hesabı burada her yenilemede yeniden yapılır. */
public class OdemeWidget extends AppWidgetProvider {
    private static final int[] SATIR = {R.id.s1, R.id.s2, R.id.s3, R.id.s4, R.id.s5}, AD = {R.id.a1, R.id.a2, R.id.a3, R.id.a4, R.id.a5}, SAG = {R.id.t1, R.id.t2, R.id.t3, R.id.t4, R.id.t5};

    static ComponentName ben(Context c) { return new ComponentName(c, OdemeWidget.class); }

    static void yaz(Context c, String json) {
        if (json.equals(Hatirlatici.depo(c).getString("widget", ""))) return;
        Hatirlatici.depo(c).edit().putString("widget", json).apply();
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(ben(c))) ciz(c, m, id);
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) ciz(c, m, id); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle b) { ciz(c, m, id); }

    private static String gun(LocalDate d, LocalDate bugun, boolean en) {
        long k = ChronoUnit.DAYS.between(bugun, d);
        if (k == 0) return en ? "Today" : "Bugün";
        if (k == 1) return en ? "Tomorrow" : "Yarın";
        if (k < 7) return en ? "In " + k + " days" : k + " gün sonra";
        return d.format(DateTimeFormatter.ofPattern(en ? "MMM d" : "d MMM", en ? Locale.ENGLISH : new Locale("tr")));
    }

    private static void ciz(Context c, AppWidgetManager m, int id) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        JSONObject o; try { o = new JSONObject(Hatirlatici.depo(c).getString("widget", "{}")); } catch (Exception e) { o = new JSONObject(); }
        boolean en = "en".equals(o.optString("dil")), kilit = o.optBoolean("gizli"), var = o.has("toplam");
        v.setViewVisibility(R.id.ust, var && !kilit ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.etiket, en ? "Per month" : "Aylık"); v.setTextViewText(R.id.toplam, o.optString("toplam"));
        int boy = m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110), sigan = Math.max(1, Math.min(SATIR.length, (boy - 68) / 26)), n = 0;
        JSONArray l = o.optJSONArray("liste"); LocalDate bugun = LocalDate.now();
        for (int i = 0; l != null && !kilit && i < l.length() && n < sigan; i++) {
            JSONObject x = l.optJSONObject(i); if (x == null) continue;
            LocalDate d; try { d = LocalDate.parse(x.optString("gun")); } catch (Exception e) { continue; }
            if (d.isBefore(bugun)) continue;
            v.setViewVisibility(SATIR[n], View.VISIBLE); v.setTextViewText(AD[n], x.optString("ad")); v.setTextViewText(SAG[n], gun(d, bugun, en) + "  " + x.optString("tutar")); n++;
        }
        for (int i = n; i < SATIR.length; i++) v.setViewVisibility(SATIR[i], View.GONE);
        v.setViewVisibility(R.id.bos, n == 0 ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.bos, kilit ? (en ? "Locked. Tap to open." : "Kilitli. Açmak için dokun.") : var ? (en ? "No upcoming payments." : "Yaklaşan ödeme yok.") : c.getString(R.string.widget_bos));
        v.setOnClickPendingIntent(android.R.id.background, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).setAction("com.tikirtikir.app.WIDGET").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        m.updateAppWidget(id, v);
    }
}

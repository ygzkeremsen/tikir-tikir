package com.tikirtikir.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Collections;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String EV = "appassets.androidplatform.net", KOK = "https://" + EV + "/";
    private WebView web;
    private FrameLayout kutu;
    private View ust, alt;
    private ValueCallback<Uri[]> secim;
    private Uri cekim;
    private String tema = "", bekleyen;
    private boolean hazir;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Hatirlatici.kanal(this);
        kutu = new FrameLayout(this);
        web = new WebView(this);
        ust = new View(this); alt = new View(this);
        kutu.addView(web, new FrameLayout.LayoutParams(-1, -1));
        kutu.addView(ust, new FrameLayout.LayoutParams(-1, 0, android.view.Gravity.TOP));
        kutu.addView(alt, new FrameLayout.LayoutParams(-1, 0, android.view.Gravity.BOTTOM));
        setContentView(kutu);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        kutu.setOnApplyWindowInsetsListener((v, i) -> {
            int l, t, r, a;
            if (Build.VERSION.SDK_INT >= 30) {
                Insets s = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                l = s.left; t = s.top; r = s.right; a = s.bottom;
            } else { l = i.getSystemWindowInsetLeft(); t = i.getSystemWindowInsetTop(); r = i.getSystemWindowInsetRight(); a = i.getSystemWindowInsetBottom(); }
            FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) web.getLayoutParams();
            p.setMargins(l, t, r, a); web.setLayoutParams(p);
            boy(ust, t); boy(alt, a);
            return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : i.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        web.addJavascriptInterface(new Kopru(), "TikirAndroid");
        web.setWebViewClient(new Istemci());
        web.setWebChromeClient(new Krom());
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::geri);
        renkler();
        web.loadUrl(adres(getIntent()));
    }

    private static void boy(View v, int h) { ViewGroup.LayoutParams p = v.getLayoutParams(); if (p.height != h) { p.height = h; v.setLayoutParams(p); } }

    /** Başlangıç adresi: normal açılış ya da giriş bağlantısından dönüş. */
    private String adres(Intent n) {
        Uri u = n == null ? null : n.getData();
        if (u != null && "tikirtikir".equals(u.getScheme()) && "giris".equals(u.getHost())) {
            String q = u.getEncodedQuery(), f = u.getEncodedFragment();
            return KOK + "index.html" + (q == null ? "" : "?" + q) + (f == null ? "" : "#" + f);
        }
        String k = n == null ? null : n.getStringExtra("kayit");
        if (k != null && k.matches("[\\w-]{1,40}")) bekleyen = k;
        return KOK + "index.html";
    }

    @Override protected void onNewIntent(Intent n) {
        super.onNewIntent(n); setIntent(n);
        String a = adres(n);
        if (n.getData() != null) { hazir = false; web.loadUrl(a); } else kayitAc();
    }

    private void kayitAc() { if (hazir && bekleyen != null) { web.evaluateJavascript("yerliAc(" + JSONObject.quote(bekleyen) + ")", null); bekleyen = null; } }

    private void renkler() {
        boolean koyu = tema.equals("dark") || (tema.isEmpty() && (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES);
        ust.setBackgroundColor(0xFF062B4D); alt.setBackgroundColor(koyu ? 0xFF071422 : Color.WHITE); web.setBackgroundColor(koyu ? 0xFF071422 : Color.WHITE);
        getWindow().setStatusBarColor(Color.TRANSPARENT); getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController(); int m = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if (c != null) { c.setSystemBarsAppearance(0, WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS); c.setSystemBarsAppearance(koyu ? 0 : m, m); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | (koyu ? 0 : View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR));
    }
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); renkler(); }

    private void geri() {
        String u = web.getUrl();
        if (u != null && !u.startsWith(KOK + "index.html") && web.canGoBack()) { web.goBack(); return; }
        web.evaluateJavascript("window.yerliGeri?yerliGeri():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }
    /** Yalnızca Android 12 ve öncesi: yenilerde yukarıdaki geri çağırma çalışır. */
    @android.annotation.SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { geri(); }

    private class Istemci extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl(); if (!EV.equals(u.getHost())) return null;
            String p = u.getPath(); if (p == null || p.equals("/")) p = "/index.html";
            try { return new WebResourceResponse(tur(p), p.matches(".*\\.(html|js|css)$") ? "utf-8" : null, getAssets().open("www" + p)); }
            catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", Collections.emptyMap(), new ByteArrayInputStream(new byte[0])); }
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl(); if (EV.equals(u.getHost())) return false;
            String s = u.getScheme(); if ("https".equals(s) || "http".equals(s) || "mailto".equals(s)) disariAc(u);
            return true; // Google girişi dahil her dış sayfa telefonun kendi tarayıcısında açılır
        }
        @Override public void onPageFinished(WebView v, String u) { hazir = u.startsWith(KOK + "index.html"); v.postDelayed(MainActivity.this::kayitAc, 400); }
        @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { recreate(); return true; }
    }
    private static String tur(String p) {
        String e = p.substring(p.lastIndexOf('.') + 1);
        switch (e) { case "html": return "text/html"; case "js": return "text/javascript"; case "css": return "text/css"; case "png": return "image/png"; case "webp": return "image/webp"; case "woff2": return "font/woff2"; default: return "application/octet-stream"; }
    }
    private void disariAc(Uri u) { try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (ActivityNotFoundException ignored) { } }

    private File paylasYeri(String ad) throws IOException {
        File d = Dosya.klasor(this); if (!d.isDirectory() && !d.mkdirs()) throw new IOException("klasör");
        return new File(d, ad.replaceAll("[^\\p{L}\\p{N}._-]", "_"));
    }

    private class Krom extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
            if (secim != null) secim.onReceiveValue(null); secim = c; cekim = null;
            try {
                if (p.isCaptureEnabled()) {
                    cekim = Dosya.adres(paylasYeri("cekim.jpg"));
                    Intent k = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, cekim).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    k.setClipData(ClipData.newRawUri("", cekim)); startActivityForResult(k, 1); return true;
                }
                Intent k = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                startActivityForResult(k, 1); return true;
            } catch (Exception e) { secim = null; cekim = null; return false; }
        }
    }
    @Override protected void onActivityResult(int no, int sonuc, Intent d) {
        if (no != 1 || secim == null) return; Uri[] u = null;
        if (sonuc == RESULT_OK) {
            if (cekim != null) u = new Uri[]{cekim};
            else if (d != null && d.getClipData() != null) { ClipData c = d.getClipData(); u = new Uri[c.getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = c.getItemAt(i).getUri(); }
            else if (d != null && d.getData() != null) u = new Uri[]{d.getData()};
        }
        secim.onReceiveValue(u); secim = null; cekim = null;
    }

    @Override public void onRequestPermissionsResult(int no, String[] p, int[] r) { getPreferences(MODE_PRIVATE).edit().putBoolean("soruldu", true).apply(); web.evaluateJavascript("window.yerliIzin&&yerliIzin()", null); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { kutu.removeAllViews(); web.destroy(); super.onDestroy(); }

    /** Web tarafından çağrılan işler. Yalnızca uygulamanın kendi sayfaları bu WebView içinde açılır. */
    private class Kopru {
        @JavascriptInterface public String izin() {
            if (getSystemService(NotificationManager.class).areNotificationsEnabled()) return "granted";
            return Build.VERSION.SDK_INT >= 33 && (!getPreferences(MODE_PRIVATE).getBoolean("soruldu", false) || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) ? "default" : "denied";
        }
        @JavascriptInterface public void izinIste() { runOnUiThread(() -> { if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 2); }); }
        @JavascriptInterface public void izinAyari() { startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); }
        @JavascriptInterface public void planla(String json) { Hatirlatici.kur(getApplicationContext(), json); }
        @JavascriptInterface public void widget(String json) { OdemeWidget.yaz(getApplicationContext(), json); }
        @JavascriptInterface public boolean widgetEkle() {
            android.appwidget.AppWidgetManager m = getSystemService(android.appwidget.AppWidgetManager.class);
            return m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(OdemeWidget.ben(MainActivity.this), null, null);
        }
        @JavascriptInterface public void tema(String t) { runOnUiThread(() -> { String y = t == null ? "" : t; if (!y.equals(tema)) { tema = y; renkler(); } }); }
        @JavascriptInterface public void metin(String m) { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, m), null)); }
        @JavascriptInterface public void paylas(String ad, String tur, String b64, String metin) {
            try {
                File f = paylasYeri(ad); try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
                Uri u = Dosya.adres(f);
                Intent n = new Intent(Intent.ACTION_SEND).setType(tur.split(";")[0]).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                if (metin != null && !metin.isEmpty()) n.putExtra(Intent.EXTRA_TEXT, metin);
                n.setClipData(ClipData.newRawUri("", u)); startActivity(Intent.createChooser(n, null));
            } catch (Exception e) { android.util.Log.w("Tikir", "Dosya paylaşılamadı", e); }
        }
    }
}

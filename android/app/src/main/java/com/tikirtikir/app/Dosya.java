package com.tikirtikir.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;

/** Yedek, rapor ve özet görselini başka uygulamayla paylaşır. Yalnızca cache/paylas klasörünü, izin verilen uygulamaya açar. */
public class Dosya extends ContentProvider {
    static File klasor(Context c) { return new File(c.getCacheDir(), "paylas"); }
    static Uri adres(File f) { return new Uri.Builder().scheme("content").authority("com.tikirtikir.app.dosya").appendPath(f.getName()).build(); }

    private File bul(Uri u) throws FileNotFoundException {
        try {
            File k = klasor(getContext()).getCanonicalFile(), f = new File(k, String.valueOf(u.getLastPathSegment())).getCanonicalFile();
            if (u.getPathSegments().size() == 1 && k.equals(f.getParentFile())) return f;
        } catch (IOException ignored) { }
        throw new FileNotFoundException();
    }
    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mod) throws FileNotFoundException { return ParcelFileDescriptor.open(bul(u), ParcelFileDescriptor.parseMode(mod)); }
    @Override public String getType(Uri u) {
        String a = String.valueOf(u.getLastPathSegment());
        return a.endsWith(".png") ? "image/png" : a.endsWith(".jpg") ? "image/jpeg" : a.endsWith(".ics") ? "text/calendar" : a.endsWith(".csv") ? "text/csv" : a.endsWith(".json") ? "application/json" : "application/octet-stream";
    }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        String[] k = p != null ? p : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}; MatrixCursor c = new MatrixCursor(k, 1);
        try { File f = bul(u); Object[] r = new Object[k.length]; for (int i = 0; i < k.length; i++) r[i] = k[i].equals(OpenableColumns.DISPLAY_NAME) ? f.getName() : k[i].equals(OpenableColumns.SIZE) ? (Object) f.length() : null; c.addRow(r); } catch (FileNotFoundException ignored) { }
        return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}

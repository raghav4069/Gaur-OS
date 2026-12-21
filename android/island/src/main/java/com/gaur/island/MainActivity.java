package com.gaur.island;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.Typeface;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Button;

public class MainActivity extends Activity {
    private LinearLayout root;
    private TextView status;

    private TextView text(String value, int size, int color) {
        TextView t = new TextView(this);
        t.setText(value); t.setTextSize(size); t.setTextColor(color);
        return t;
    }
    private void actionButton(String label, Runnable action) {
        Button b = new Button(this);
        b.setText(label); b.setAllCaps(false);
        b.setOnClickListener(v -> action.run());
        root.addView(b, new LinearLayout.LayoutParams(-1, -2));
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(7,8,13));
        getWindow().setNavigationBarColor(Color.rgb(7,8,13));
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(28,36,28,24);
        root.setBackgroundColor(Color.rgb(7,8,13));
        TextView title = text("GAUR ISLAND", 27, Color.WHITE);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        root.addView(title);
        TextView sub = text("Dynamic notifications. Smooth glass. Made for Galaxy J8.", 14, 0xffaeb6c8);
        sub.setPadding(0,10,0,24); root.addView(sub);
        status = text("Checking permissions…", 14, 0xff8ed6ff);
        status.setPadding(0,0,0,18); root.addView(status);
        actionButton("1 · Allow display over other apps", () -> {
            if (!Settings.canDrawOverlays(this)) {
                startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:"+getPackageName())));
            } else updateStatus();
        });
        actionButton("2 · Enable notification access", () ->
            startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")));
        actionButton("Start Gaur Island", () -> {
            if (!Settings.canDrawOverlays(this)) {
                startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:"+getPackageName())));
                return;
            }
            startService(new Intent(this, IslandService.class));
            status.setText("Island is running · Tap the pill to expand");
        });
        actionButton("Stop Gaur Island", () -> {
            stopService(new Intent(this, IslandService.class));
            status.setText("Island stopped");
        });
        TextView note = text("Notification access is optional for the basic battery island. Android permission controls remain in your hands.", 12, 0xff778196);
        note.setPadding(0,26,0,0); root.addView(note);
        setContentView(root);
        updateStatus();
    }
    @Override protected void onResume() { super.onResume(); updateStatus(); }
    private void updateStatus() {
        if (status == null) return;
        status.setText("Overlay: " + (Settings.canDrawOverlays(this) ? "Allowed" : "Needed")
            + "   ·   Android 10 / Galaxy J8 target");
    }
}

package com.gaur.island;

import android.app.Service;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.BatteryManager;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.view.animation.OvershootInterpolator;
import android.widget.LinearLayout;
import android.widget.TextView;

public class IslandService extends Service {
    private WindowManager wm;
    private LinearLayout pill, expanded;
    private TextView mainText, detailText;
    private WindowManager.LayoutParams params;
    private boolean isExpanded = false;
    private int battery = 0;
    private boolean charging = false;
    private float downX, downY;
    private int startX, startY;
    private static final String CHANNEL = "gaur_island_active";

    private final BroadcastReceiver batteryReceiver = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            battery = i.getIntExtra(BatteryManager.EXTRA_LEVEL, 0);
            int scale = i.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
            if (scale > 0) battery = Math.round(battery * 100f / scale);
            int state = i.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
            charging = state == BatteryManager.BATTERY_STATUS_CHARGING || state == BatteryManager.BATTERY_STATUS_FULL;
            refresh();
        }
    };
    private final BroadcastReceiver notificationReceiver = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            String app = i.getStringExtra("app");
            String title = i.getStringExtra("title");
            String body = i.getStringExtra("body");
            if (title != null && !title.isEmpty()) {
                if (mainText != null) mainText.setText((app == null ? "Notification" : app) + " · " + title);
                if (detailText != null) detailText.setText(body == null ? "New notification" : body);
                expand();
            }
        }
    };

    @Override public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Gaur Island", NotificationManager.IMPORTANCE_LOW);
            ((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
            Notification n = new Notification.Builder(this, CHANNEL)
                .setContentTitle("Gaur Island is active")
                .setContentText("Your floating island is running")
                .setSmallIcon(android.R.drawable.ic_dialog_info).build();
            startForeground(71, n);
        }
        if (!Settings.canDrawOverlays(this)) { stopSelf(); return; }
        wm = (WindowManager)getSystemService(WINDOW_SERVICE);
        IntentFilter batteryFilter = new IntentFilter(Intent.ACTION_BATTERY_CHANGED);
        Intent sticky = registerReceiver(batteryReceiver, batteryFilter);
        if (sticky != null) batteryReceiver.onReceive(this, sticky);
        registerReceiver(notificationReceiver, new IntentFilter("com.gaur.island.NOTIFICATION"));
        showIsland();
    }

    private GradientDrawable background(int radius, int color, int stroke) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color); d.setCornerRadius(radius);
        d.setStroke(1, stroke);
        return d;
    }
    private TextView label(String value, int size, int color) {
        TextView t = new TextView(this);
        t.setText(value); t.setTextSize(size); t.setTextColor(color);
        return t;
    }
    private WindowManager.LayoutParams makeParams(int width, int height) {
        int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
        WindowManager.LayoutParams p = new WindowManager.LayoutParams(width, height, type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT);
        p.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        p.y = 8;
        return p;
    }
    private void showIsland() {
        pill = new LinearLayout(this);
        pill.setGravity(Gravity.CENTER);
        pill.setOrientation(LinearLayout.VERTICAL);
        pill.setPadding(22, 8, 22, 8);
        pill.setBackground(background(60, 0xff08090d, 0xff303744));
        mainText = label("", 12, Color.WHITE);
        mainText.setTypeface(Typeface.DEFAULT_BOLD);
        detailText = label("", 11, 0xffaeb9cb);
        pill.addView(mainText);
        expanded = new LinearLayout(this);
        expanded.setOrientation(LinearLayout.VERTICAL);
        expanded.setPadding(8, 8, 8, 6);
        expanded.addView(detailText);
        TextView hint = label("Tap to collapse", 10, 0xff7d8aa0);
        hint.setPadding(0,8,0,0); expanded.addView(hint);
        expanded.setVisibility(View.GONE);
        pill.addView(expanded);
        refresh();
        params = makeParams(190, 42);
        pill.setOnTouchListener((v, e) -> handleTouch(e));
        pill.setOnClickListener(v -> toggle());
        try {
            wm.addView(pill, params);
            pill.setScaleX(.65f); pill.setScaleY(.65f);
            pill.animate().scaleX(1f).scaleY(1f).setDuration(420).setInterpolator(new OvershootInterpolator()).start();
        } catch (Exception ignored) { stopSelf(); }
    }
    private boolean handleTouch(MotionEvent e) {
        switch (e.getAction()) {
            case MotionEvent.ACTION_DOWN:
                downX=e.getRawX(); downY=e.getRawY(); startX=params.x; startY=params.y; return true;
            case MotionEvent.ACTION_MOVE:
                float dx=e.getRawX()-downX, dy=e.getRawY()-downY;
                if (Math.abs(dx)>8 || Math.abs(dy)>8) {
                    params.x=startX+(int)dx; params.y=startY+(int)dy;
                    try { wm.updateViewLayout(pill,params); } catch(Exception ignored) {}
                }
                return true;
            case MotionEvent.ACTION_UP:
                if (Math.abs(e.getRawX()-downX)<8 && Math.abs(e.getRawY()-downY)<8) toggle();
                return true;
        }
        return false;
    }
    private void toggle() {
        isExpanded = !isExpanded;
        expanded.setVisibility(isExpanded ? View.VISIBLE : View.GONE);
        params.width = isExpanded ? Math.min(getResources().getDisplayMetrics().widthPixels-36, 340) : 190;
        params.height = isExpanded ? WindowManager.LayoutParams.WRAP_CONTENT : 42;
        pill.animate().scaleX(.96f).scaleY(.96f).setDuration(90).withEndAction(() -> {
            pill.animate().scaleX(1f).scaleY(1f).setDuration(140).start();
        }).start();
        try { wm.updateViewLayout(pill, params); } catch(Exception ignored) {}
    }
    private void expand() {
        if (!isExpanded) toggle();
    }
    private void refresh() {
        if (mainText != null) mainText.setText((charging ? "⚡ " : "● ") + battery + "% battery");
        if (detailText != null && (detailText.getText() == null || detailText.getText().length()==0))
            detailText.setText(charging ? "Charging" : "Battery status");
    }
    @Override public int onStartCommand(Intent i, int flags, int id) { return START_STICKY; }
    @Override public void onDestroy() {
        try { unregisterReceiver(batteryReceiver); } catch(Exception ignored) {}
        try { unregisterReceiver(notificationReceiver); } catch(Exception ignored) {}
        if (pill != null && wm != null) try { wm.removeView(pill); } catch(Exception ignored) {}
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent i) { return null; }
}

package com.gaur.locks;

import android.app.Service;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class PanelService extends Service {
    private WindowManager wm;
    private View bubble, panel;
    private static final String CHANNEL="gaur_panel";
    @Override public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch=new NotificationChannel(CHANNEL,"GAUR Locks panel",NotificationManager.IMPORTANCE_LOW);
            ((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
            Notification n=new Notification.Builder(this,CHANNEL).setContentTitle("GAUR Locks is ready").setContentText("Your custom panel handle is active").setSmallIcon(android.R.drawable.ic_menu_view).build();
            startForeground(41,n);
        }
        if (Settings.canDrawOverlays(this)) showBubble();
        else stopSelf();
    }
    private WindowManager.LayoutParams params(int w,int h,int gravity) {
        int type=Build.VERSION.SDK_INT>=26?WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY:WindowManager.LayoutParams.TYPE_PHONE;
        WindowManager.LayoutParams p=new WindowManager.LayoutParams(w,h,type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT);
        p.gravity=gravity;
        return p;
    }
    private void showBubble() {
        wm=(WindowManager)getSystemService(WINDOW_SERVICE);
        TextView b=new TextView(this); b.setText("G"); b.setTextColor(Color.WHITE); b.setTextSize(18); b.setGravity(Gravity.CENTER); b.setBackgroundColor(Color.rgb(74,101,190));
        bubble=b; b.setOnClickListener(v->showPanel());
        try { wm.addView(bubble,params(54,54,Gravity.RIGHT|Gravity.CENTER_VERTICAL)); } catch(Exception ignored) {}
    }
    private void showPanel() {
        if(panel!=null){try{wm.removeView(panel);}catch(Exception ignored){}}
        LinearLayout root=new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setPadding(24,24,24,24); root.setBackgroundColor(Color.rgb(15,22,40));
        TextView title=new TextView(this); title.setText("GAUR Control Center     ×"); title.setTextColor(Color.WHITE); title.setTextSize(20); title.setPadding(0,0,0,22); title.setOnClickListener(v->closePanel()); root.addView(title);
        LinearLayout row=new LinearLayout(this); row.setOrientation(LinearLayout.HORIZONTAL);
        addTile(row,"Wi-Fi",()->open(Settings.ACTION_WIFI_SETTINGS)); addTile(row,"Bluetooth",()->open(Settings.ACTION_BLUETOOTH_SETTINGS)); addTile(row,"Airplane",()->open(Settings.ACTION_AIRPLANE_MODE_SETTINGS)); root.addView(row);
        LinearLayout row2=new LinearLayout(this); row2.setOrientation(LinearLayout.HORIZONTAL);
        addTile(row2,"Display",()->open(Settings.ACTION_DISPLAY_SETTINGS)); addTile(row2,"Sound",()->open(Settings.ACTION_SOUND_SETTINGS)); addTile(row2,"Notifications",()->open("android.settings.NOTIFICATION_LISTENER_SETTINGS")); root.addView(row2);
        TextView hint=new TextView(this); hint.setText("Some protected system controls open Android settings. Samsung's original notification shade remains available."); hint.setTextColor(Color.LTGRAY); hint.setPadding(0,24,0,0); root.addView(hint);
        panel=root;
        WindowManager.LayoutParams p=params(WindowManager.LayoutParams.MATCH_PARENT,WindowManager.LayoutParams.WRAP_CONTENT,Gravity.TOP);
        p.flags=WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN|WindowManager.LayoutParams.FLAG_DIM_BEHIND;
        p.dimAmount=.55f;
        try{wm.addView(panel,p);}catch(Exception ignored){}
    }
    private void addTile(LinearLayout row,String name,Runnable action){
        Button b=new Button(this); b.setText(name); b.setTextSize(11); b.setOnClickListener(v->{closePanel();action.run();});
        row.addView(b,new LinearLayout.LayoutParams(0,120,1));
    }
    private void open(String action){try{Intent i=new Intent(action);i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);startActivity(i);}catch(Exception ignored){}}
    private void closePanel(){if(panel!=null){try{wm.removeView(panel);}catch(Exception ignored){}panel=null;}}
    @Override public void onDestroy(){closePanel();if(bubble!=null){try{wm.removeView(bubble);}catch(Exception ignored){}bubble=null;}super.onDestroy();}
    @Override public IBinder onBind(Intent i){return null;}
}
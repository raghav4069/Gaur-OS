package com.gaur.island;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.Typeface;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.view.View;
import android.widget.*;
import android.content.SharedPreferences;
import android.graphics.drawable.GradientDrawable;

public class MainActivity extends Activity {
    private LinearLayout root;
    private TextView status;
    private SharedPreferences prefs;
    private final int white=Color.WHITE, muted=0xffaeb6c8, accent=0xff75caff;
    private TextView text(String s,int size,int color){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);return t;}
    private void heading(String s){TextView t=text(s,17,white);t.setTypeface(null,Typeface.BOLD);t.setPadding(0,22,0,8);root.addView(t);}
    private void button(String s,Runnable r){Button b=new Button(this);b.setText(s);b.setAllCaps(false);b.setOnClickListener(v->r.run());root.addView(b,new LinearLayout.LayoutParams(-1,-2));}
    private void changed(){sendBroadcast(new Intent("com.gaur.island.SETTINGS").setPackage(getPackageName()));}
    private void toggle(String title,String key,boolean def){
        Switch sw=new Switch(this);sw.setText(title);sw.setTextColor(white);sw.setPadding(0,7,0,7);sw.setChecked(prefs.getBoolean(key,def));
        sw.setOnCheckedChangeListener((b,v)->{prefs.edit().putBoolean(key,v).apply();changed();});root.addView(sw);
    }
    private void slider(String title,String key,int min,int max,int def){
        TextView label=text(title+" · "+prefs.getInt(key,def),13,muted);root.addView(label);
        SeekBar bar=new SeekBar(this);bar.setMax(max-min);bar.setProgress(prefs.getInt(key,def)-min);
        bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){
            public void onProgressChanged(SeekBar b,int p,boolean u){label.setText(title+" · "+(p+min));}
            public void onStartTrackingTouch(SeekBar b){}
            public void onStopTrackingTouch(SeekBar b){prefs.edit().putInt(key,b.getProgress()+min).apply();changed();}
        });root.addView(bar);
    }
    private void preset(String name,int color){
        Button b=new Button(this);b.setText(name);b.setAllCaps(false);b.setOnClickListener(v->{prefs.edit().putInt("accent",color).apply();changed();});root.addView(b);
    }
    @Override public void onCreate(Bundle b){
        super.onCreate(b);prefs=getSharedPreferences("island",MODE_PRIVATE);
        getWindow().setStatusBarColor(0xff07080d);getWindow().setNavigationBarColor(0xff07080d);
        ScrollView scroll=new ScrollView(this);root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setPadding(24,30,24,28);root.setBackgroundColor(0xff07080d);scroll.addView(root);
        TextView title=text("GAUR ISLAND",28,white);title.setTypeface(null,Typeface.BOLD);root.addView(title);
        TextView sub=text("A customizable glass island for Android 10 · Galaxy J8",13,muted);sub.setPadding(0,7,0,18);root.addView(sub);
        status=text("",13,accent);root.addView(status);
        button("Allow display over other apps",()->{if(!Settings.canDrawOverlays(this))startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));});
        button("Enable notification access",()->startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")));
        button("START ISLAND",()->{if(!Settings.canDrawOverlays(this)){startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));return;}startService(new Intent(this,IslandService.class));status.setText("Island started");});
        button("STOP ISLAND",()->{stopService(new Intent(this,IslandService.class));status.setText("Island stopped");});
        heading("DISPLAY");
        toggle("Show battery percentage","showBattery",true);
        toggle("Show live clock","showClock",true);
        toggle("Show date","showDate",false);
        toggle("24-hour clock","hour24",true);
        toggle("Show notification previews","notifications",true);
        toggle("Auto-start after reboot","auto_start",false);
        toggle("Smooth entry and tap animations","animations",true);
        toggle("Vibrate for notifications","vibrate",false);
        heading("ISLAND APPEARANCE");
        slider("Island width","width",150,330,190);
        slider("Panel opacity","opacity",65,100,96);
        slider("Corner roundness","radius",16,60,28);
        heading("ACCENT COLOUR");
        preset("Ice blue",0xff75caff);preset("Violet",0xffb59aff);preset("Rose",0xffff91b5);
        preset("Amber",0xffffc36e);preset("White",0xfff2f4fa);preset("Mint",0xff82e5c0);
        heading("DEVICE STATUS");
        TextView info=text("Battery level, charging state, temperature, power connection and battery health are read from Android system broadcasts. Notification previews require explicit Notification access. The app does not read messages unless Android delivers them in a notification.",12,muted);
        info.setPadding(0,8,0,22);root.addView(info);
        setContentView(scroll);updateStatus();
    }
    @Override protected void onResume(){super.onResume();if(prefs!=null)updateStatus();}
    private void updateStatus(){if(status!=null)status.setText("Overlay permission: "+(Settings.canDrawOverlays(this)?"Granted":"Not granted"));}
}

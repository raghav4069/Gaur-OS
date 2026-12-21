package com.gaur.island;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.view.animation.OvershootInterpolator;
import android.widget.*;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class IslandService extends Service {
    private WindowManager wm;
    private LinearLayout pill, expanded, detailBox;
    private TextView mainText, detailText, clockText;
    private WindowManager.LayoutParams params;
    private boolean isExpanded=false, dragging=false;
    private float downX,downY;
    private int startX,startY,battery=0,temp=0,health=0,plugged=0;
    private boolean charging=false;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private static final String CHANNEL="gaur_island_active";
    private final Runnable clockTick=new Runnable(){ public void run(){ refresh(); handler.postDelayed(this,1000); }};
    private final BroadcastReceiver batteryReceiver=new BroadcastReceiver(){
        public void onReceive(Context c,Intent i){
            battery=i.getIntExtra(BatteryManager.EXTRA_LEVEL,0);
            int scale=i.getIntExtra(BatteryManager.EXTRA_SCALE,100);
            if(scale>0) battery=Math.round(battery*100f/scale);
            int state=i.getIntExtra(BatteryManager.EXTRA_STATUS,-1);
            charging=state==BatteryManager.BATTERY_STATUS_CHARGING||state==BatteryManager.BATTERY_STATUS_FULL;
            temp=i.getIntExtra(BatteryManager.EXTRA_TEMPERATURE,0);
            health=i.getIntExtra(BatteryManager.EXTRA_HEALTH,0);
            plugged=i.getIntExtra(BatteryManager.EXTRA_PLUGGED,0);
            refresh();
        }
    };
    private final BroadcastReceiver notificationReceiver=new BroadcastReceiver(){
        public void onReceive(Context c,Intent i){
            if(!prefs().getBoolean("notifications",true)) return;
            String title=i.getStringExtra("title"), body=i.getStringExtra("body"), app=i.getStringExtra("app");
            if(title!=null&&!title.isEmpty()){
                if(mainText!=null) mainText.setText((app==null?"Notification":shortApp(app))+" · "+title);
                if(detailText!=null) detailText.setText(body==null?"New notification":body);
                if(prefs().getBoolean("vibrate",false)) ((android.os.Vibrator)getSystemService(VIBRATOR_SERVICE)).vibrate(35);
                if(!isExpanded) toggle();
            }
        }
    };
    private final BroadcastReceiver settingsReceiver=new BroadcastReceiver(){
        public void onReceive(Context c,Intent i){ applySettings(); refresh(); }
    };
    private android.content.SharedPreferences prefs(){return getSharedPreferences("island",MODE_PRIVATE);}
    @Override public void onCreate(){
        super.onCreate();
        if(Build.VERSION.SDK_INT>=26){
            NotificationChannel ch=new NotificationChannel(CHANNEL,"Gaur Island",NotificationManager.IMPORTANCE_LOW);
            ((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
            Notification n=new Notification.Builder(this,CHANNEL).setContentTitle("Gaur Island is active")
                .setContentText("Floating island is running").setSmallIcon(android.R.drawable.ic_dialog_info).build();
            startForeground(71,n);
        }
        if(!Settings.canDrawOverlays(this)){stopSelf();return;}
        wm=(WindowManager)getSystemService(WINDOW_SERVICE);
        Intent sticky=registerReceiver(batteryReceiver,new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        if(sticky!=null) batteryReceiver.onReceive(this,sticky);
        registerReceiver(notificationReceiver,new IntentFilter("com.gaur.island.NOTIFICATION"));
        registerReceiver(settingsReceiver,new IntentFilter("com.gaur.island.SETTINGS"));
        showIsland(); handler.post(clockTick);
    }
    private GradientDrawable bg(int radius,int color,int stroke){
        GradientDrawable d=new GradientDrawable(); d.setColor(color); d.setCornerRadius(radius); d.setStroke(1,stroke); return d;
    }
    private TextView label(String s,int size,int color){
        TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);return t;
    }
    private int accent(){return prefs().getInt("accent",0xff70c8ff);}
    private int islandWidth(){return prefs().getInt("width",190);}
    private int alpha(){return prefs().getInt("opacity",96);}
    private int panelColor(){
        int a=Math.max(150,Math.min(255,alpha()*255/100));
        return Color.argb(a,7,9,15);
    }
    private WindowManager.LayoutParams makeParams(int w,int h){
        int type=Build.VERSION.SDK_INT>=26?WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY:WindowManager.LayoutParams.TYPE_PHONE;
        WindowManager.LayoutParams p=new WindowManager.LayoutParams(w,h,type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,PixelFormat.TRANSLUCENT);
        // Use TOP|LEFT coordinates so drag offsets are unambiguous on Android 10.
        p.gravity=Gravity.TOP|Gravity.LEFT;
        int screenW=getResources().getDisplayMetrics().widthPixels;
        int defaultX=Math.max(0,(screenW-w)/2);
        p.x=prefs().getInt("posX",defaultX);
        p.y=prefs().getInt("posY",8);
        return p;
    }
    private void showIsland(){
        pill=new LinearLayout(this);pill.setGravity(Gravity.CENTER);pill.setOrientation(LinearLayout.VERTICAL);
        pill.setPadding(20,8,20,8);
        mainText=label("",12,Color.WHITE);mainText.setTypeface(Typeface.DEFAULT_BOLD);
        clockText=label("",11,accent());clockText.setGravity(Gravity.CENTER);
        detailText=label("",11,0xffc4ccda);
        pill.addView(mainText);pill.addView(clockText);
        expanded=new LinearLayout(this);expanded.setOrientation(LinearLayout.VERTICAL);expanded.setPadding(9,8,9,7);
        expanded.addView(detailText);
        TextView status=label("Tap to collapse  ·  Open Gaur Island for settings",9,0xff8492a8);
        status.setPadding(0,7,0,0);expanded.addView(status);
        expanded.setVisibility(View.GONE);pill.addView(expanded);
        params=makeParams(islandWidth(),48);applySettings();refresh();
        // Attach the same gesture handler to every visible island surface.
        // This prevents child TextViews/containers from swallowing drag gestures.
        pill.setClickable(true);
        pill.setOnTouchListener((v,e)->handleTouch(e));
        mainText.setOnTouchListener((v,e)->handleTouch(e));
        clockText.setOnTouchListener((v,e)->handleTouch(e));
        expanded.setOnTouchListener((v,e)->handleTouch(e));
        detailText.setOnTouchListener((v,e)->handleTouch(e));
        try{wm.addView(pill,params);if(prefs().getBoolean("animations",true)){
            pill.setScaleX(.65f);pill.setScaleY(.65f);pill.animate().scaleX(1).scaleY(1).setDuration(380).setInterpolator(new OvershootInterpolator()).start();
        }}catch(Exception ex){stopSelf();}
    }
    private boolean handleTouch(MotionEvent e){
        switch(e.getAction()){
            case MotionEvent.ACTION_DOWN:downX=e.getRawX();downY=e.getRawY();startX=params.x;startY=params.y;dragging=false;return true;
            case MotionEvent.ACTION_MOVE:
                float dx=e.getRawX()-downX,dy=e.getRawY()-downY;
                if(Math.abs(dx)>6||Math.abs(dy)>6)dragging=true;
                if(dragging){
                    int screenW=getResources().getDisplayMetrics().widthPixels;
                    int screenH=getResources().getDisplayMetrics().heightPixels;
                    int viewW=pill.getWidth()>0?pill.getWidth():params.width;
                    int viewH=pill.getHeight()>0?pill.getHeight():48;
                    params.x=Math.max(0,Math.min(screenW-viewW,startX+(int)dx));
                    params.y=Math.max(0,Math.min(screenH-viewH,startY+(int)dy));
                    try{wm.updateViewLayout(pill,params);}catch(Exception ignored){}
                }
                return true;
            case MotionEvent.ACTION_UP:
                if(dragging){
                    prefs().edit().putInt("posX",params.x).putInt("posY",params.y).apply();
                } else toggle();
                return true;
        }return false;
    }
    private void toggle(){
        isExpanded=!isExpanded;expanded.setVisibility(isExpanded?View.VISIBLE:View.GONE);
        params.width=isExpanded?Math.min(getResources().getDisplayMetrics().widthPixels-28,360):islandWidth();
        params.height=WindowManager.LayoutParams.WRAP_CONTENT;
        if(prefs().getBoolean("animations",true))pill.animate().scaleX(.96f).scaleY(.96f).setDuration(80).withEndAction(()->pill.animate().scaleX(1).scaleY(1).setDuration(130).start()).start();
        try{wm.updateViewLayout(pill,params);}catch(Exception ignored){}
    }
    private String shortApp(String p){int n=p.lastIndexOf('.');return n>=0?p.substring(n+1):p;}
    private void applySettings(){
        if(pill==null)return;
        int radius=prefs().getInt("radius",28);
        pill.setBackground(bg(radius,panelColor(),0xff30394a));
        pill.setAlpha(1f);
        clockText.setTextColor(accent());
        params.width=isExpanded?Math.min(getResources().getDisplayMetrics().widthPixels-28,360):islandWidth();
        try{wm.updateViewLayout(pill,params);}catch(Exception ignored){}
    }
    private void refresh(){
        if(mainText==null)return;
        boolean showBattery=prefs().getBoolean("showBattery",true);
        boolean showClock=prefs().getBoolean("showClock",true);
        boolean showDate=prefs().getBoolean("showDate",false);
        String time=new SimpleDateFormat(prefs().getBoolean("hour24",true)?"HH:mm":"hh:mm a",Locale.getDefault()).format(new Date());
        String date=new SimpleDateFormat("EEE, d MMM",Locale.getDefault()).format(new Date());
        if(mainText.getText().toString().contains(" · ") && !mainText.getText().toString().contains("% battery")){
            // Preserve the latest notification headline until the next battery update.
        } else if(showBattery) mainText.setText((charging?"⚡ ":"● ")+battery+"% battery");
        else mainText.setText(charging?"⚡ Charging":"Gaur Island");
        clockText.setVisibility(showClock?View.VISIBLE:View.GONE);
        clockText.setText(time+(showDate?"  ·  "+date:""));
        StringBuilder d=new StringBuilder();
        d.append(charging?"Charging":"On battery").append("  ·  ").append(battery).append("%");
        if(temp>0)d.append("  ·  ").append(String.format(Locale.getDefault(),"%.1f°C",temp/10f));
        if(health==BatteryManager.BATTERY_HEALTH_GOOD)d.append("  ·  Battery health good");
        if(plugged!=0)d.append("  ·  Power connected");
        detailText.setText(d.toString());
        if(!prefs().getBoolean("showBattery",true)&&!isExpanded)mainText.setText("Gaur Island");
    }
    @Override public int onStartCommand(Intent i,int flags,int id){return START_STICKY;}
    @Override public void onDestroy(){
        handler.removeCallbacks(clockTick);
        try{unregisterReceiver(batteryReceiver);}catch(Exception ignored){}
        try{unregisterReceiver(notificationReceiver);}catch(Exception ignored){}
        try{unregisterReceiver(settingsReceiver);}catch(Exception ignored){}
        if(pill!=null&&wm!=null)try{wm.removeView(pill);}catch(Exception ignored){}
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent i){return null;}
}

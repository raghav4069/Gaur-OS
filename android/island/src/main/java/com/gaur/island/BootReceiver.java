package com.gaur.island;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.provider.Settings;

public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())
            && Settings.canDrawOverlays(context)
            && context.getSharedPreferences("island", Context.MODE_PRIVATE).getBoolean("auto_start", false)) {
            context.startService(new Intent(context, IslandService.class));
        }
    }
}

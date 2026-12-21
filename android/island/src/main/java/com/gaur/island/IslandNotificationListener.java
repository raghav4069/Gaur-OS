package com.gaur.island;

import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.app.Notification;
import android.os.Bundle;
import android.content.Intent;

public class IslandNotificationListener extends NotificationListenerService {
    @Override public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || sbn.getPackageName().equals(getPackageName())) return;
        Notification n = sbn.getNotification();
        Bundle extras = n.extras;
        String title = extras == null ? "" : String.valueOf(extras.getCharSequence(Notification.EXTRA_TITLE, ""));
        String body = extras == null ? "" : String.valueOf(extras.getCharSequence(Notification.EXTRA_TEXT, ""));
        String app = sbn.getPackageName();
        Intent i = new Intent("com.gaur.island.NOTIFICATION");
        i.setPackage(getPackageName());
        i.putExtra("app", app);
        i.putExtra("title", title);
        i.putExtra("body", body);
        sendBroadcast(i);
    }
}

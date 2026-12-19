package com.gaur.locks;

import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

public class GaurNotificationListener extends NotificationListenerService {
    private static volatile int activeCount=0;
    @Override public void onListenerConnected(){super.onListenerConnected();refresh();}
    @Override public void onNotificationPosted(StatusBarNotification sbn){refresh();}
    @Override public void onNotificationRemoved(StatusBarNotification sbn){refresh();}
    private void refresh(){StatusBarNotification[] items=getActiveNotifications();activeCount=items==null?0:items.length;}
    public static int getActiveCount(){return activeCount;}
}

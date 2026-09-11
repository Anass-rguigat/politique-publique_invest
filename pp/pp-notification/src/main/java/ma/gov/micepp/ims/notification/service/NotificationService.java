package ma.gov.micepp.ims.notification.service;

import java.util.List;
import ma.gov.micepp.ims.notification.dto.NotificationReadAllResponse;
import ma.gov.micepp.ims.notification.dto.NotificationReadResponse;
import ma.gov.micepp.ims.notification.dto.NotificationResponse;

public interface NotificationService {

    List<NotificationResponse> listNotifications(String resolved);

    NotificationReadResponse markNotificationRead(Integer notifId);

    NotificationReadAllResponse markAllRead();
}

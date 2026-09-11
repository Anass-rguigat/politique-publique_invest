package ma.gov.micepp.ims.notification.support;

import com.corundumstudio.socketio.SocketIOServer;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import ma.gov.micepp.ims.domain.entity.Notification;
import ma.gov.micepp.ims.notification.mapper.NotificationMapper;
import org.springframework.stereotype.Component;

@Component
public class SocketNotificationEmitter {

    private final Optional<SocketIOServer> socketIOServer;
    private final NotificationMapper notificationMapper;

    public SocketNotificationEmitter(
            Optional<SocketIOServer> socketIOServer, NotificationMapper notificationMapper) {
        this.socketIOServer = socketIOServer;
        this.notificationMapper = notificationMapper;
    }

    public void emitNew(Notification notification) {
        if (notification == null || notification.getRecipientId() == null) {
            return;
        }
        socketIOServer.ifPresent(server -> {
            var payload = notificationMapper.toResponse(notification, null);
            server.getRoomOperations(userRoom(notification.getRecipientId()))
                    .sendEvent("new_notification", payload);
        });
    }

    public void emitResolved(Notification notification) {
        if (notification == null || notification.getRecipientId() == null) {
            return;
        }
        socketIOServer.ifPresent(server -> {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("id", notification.getId());
            payload.put("is_resolved", true);
            server.getRoomOperations(userRoom(notification.getRecipientId()))
                    .sendEvent("notification_resolved", payload);
        });
    }

    public void emitRead(Notification notification) {
        if (notification == null || notification.getRecipientId() == null) {
            return;
        }
        socketIOServer.ifPresent(server -> {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("id", notification.getId());
            payload.put("is_read", true);
            server.getRoomOperations(userRoom(notification.getRecipientId()))
                    .sendEvent("notification_read", payload);
        });
    }

    public static String userRoom(Integer userId) {
        return "user_" + userId;
    }
}

package ma.gov.micepp.ims.notification.support;

import com.corundumstudio.socketio.SocketIOServer;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import lombok.extern.slf4j.Slf4j;
import ma.gov.micepp.ims.domain.entity.Notification;
import ma.gov.micepp.ims.notification.mapper.NotificationMapper;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Slf4j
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
        Integer recipientId = notification.getRecipientId();
        Map<String, Object> payload = notificationMapper.toClientMap(notification);
        runAfterCommit(() -> emit(recipientId, "new_notification", payload));
    }

    public void emitResolved(Notification notification) {
        if (notification == null || notification.getRecipientId() == null) {
            return;
        }
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("id", notification.getId());
        payload.put("is_resolved", true);
        runAfterCommit(() -> emit(notification.getRecipientId(), "notification_resolved", payload));
    }

    public void emitRead(Notification notification) {
        if (notification == null || notification.getRecipientId() == null) {
            return;
        }
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("id", notification.getId());
        payload.put("is_read", true);
        runAfterCommit(() -> emit(notification.getRecipientId(), "notification_read", payload));
    }

    public static String userRoom(Integer userId) {
        return "user_" + userId;
    }

    private void emit(Integer recipientId, String event, Object payload) {
        socketIOServer.ifPresent(server -> {
            String room = userRoom(recipientId);
            int clients = server.getRoomOperations(room).getClients().size();
            log.info("Socket.IO {} -> {} ({} client(s))", event, room, clients);
            server.getRoomOperations(room).sendEvent(event, payload);
        });
    }

    private void runAfterCommit(Runnable action) {
        if (TransactionSynchronizationManager.isSynchronizationActive()
                && TransactionSynchronizationManager.isActualTransactionActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    action.run();
                }
            });
            return;
        }
        action.run();
    }
}

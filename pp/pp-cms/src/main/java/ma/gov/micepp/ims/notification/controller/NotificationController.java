package ma.gov.micepp.ims.notification.controller;

import java.util.List;
import ma.gov.micepp.ims.notification.dto.NotificationReadAllResponse;
import ma.gov.micepp.ims.notification.dto.NotificationReadResponse;
import ma.gov.micepp.ims.notification.dto.NotificationResponse;
import ma.gov.micepp.ims.notification.service.NotificationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
@PreAuthorize("isAuthenticated()")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationResponse> listNotifications(@RequestParam(required = false) String resolved) {
        return notificationService.listNotifications(resolved);
    }

    @PatchMapping("/{notifId}/read")
    public NotificationReadResponse markNotificationRead(@PathVariable Integer notifId) {
        return notificationService.markNotificationRead(notifId);
    }

    @PostMapping("/read-all")
    public NotificationReadAllResponse markAllRead() {
        return notificationService.markAllRead();
    }
}

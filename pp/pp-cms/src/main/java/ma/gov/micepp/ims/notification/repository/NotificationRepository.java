package ma.gov.micepp.ims.notification.repository;

import java.util.List;
import java.util.Optional;
import ma.gov.micepp.ims.domain.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {

    Optional<Notification> findFirstByRecipientIdAndEntityTypeAndEntityIdAndIsResolvedFalse(
            Integer recipientId, String entityType, Integer entityId);

    List<Notification> findByEntityTypeAndEntityIdAndIsResolvedFalse(String entityType, Integer entityId);

    List<Notification> findByEntityTypeAndEntityIdAndRecipientIdAndIsResolvedFalse(
            String entityType, Integer entityId, Integer recipientId);

    List<Notification> findByRecipientIdAndIsResolvedFalseOrderByIdDesc(Integer recipientId);

    List<Notification> findByRecipientIdOrderByIdDesc(Integer recipientId);

    List<Notification> findByRecipientIdAndIsReadFalseAndIsResolvedFalse(Integer recipientId);

    Optional<Notification> findByIdAndRecipientId(Integer id, Integer recipientId);

    @Query("""
            SELECT n FROM Notification n
            JOIN User u ON u.id = n.recipientId
            JOIN Role r ON r.id = u.roleId
            WHERE r.name = 'VALIDATOR'
              AND (:includeResolved = true OR n.isResolved = false)
            ORDER BY n.id DESC
            """)
    List<Notification> findValidatorNotifications(@Param("includeResolved") boolean includeResolved);

    @Query("""
            SELECT n FROM Notification n
            WHERE n.recipientId = :adminUserId
              AND (:includeResolved = true OR n.isResolved = false)
            ORDER BY n.id DESC
            """)
    List<Notification> findAdminNotifications(
            @Param("adminUserId") Integer adminUserId, @Param("includeResolved") boolean includeResolved);
}

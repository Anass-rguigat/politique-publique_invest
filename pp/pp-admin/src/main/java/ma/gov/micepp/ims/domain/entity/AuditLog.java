package ma.gov.micepp.ims.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PreRemove;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Convert;
import java.time.Instant;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.gov.micepp.ims.common.persistence.JsonMapConverter;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(
        name = "audit_logs",
        indexes = {
            @Index(name = "ix_audit_logs_user_id", columnList = "user_id"),
            @Index(name = "ix_audit_logs_action", columnList = "action"),
            @Index(name = "ix_audit_logs_entity_type", columnList = "entity_type"),
            @Index(name = "ix_audit_logs_entity_id", columnList = "entity_id"),
            @Index(name = "ix_audit_logs_timestamp", columnList = "timestamp")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "user_id")
    private Integer userId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    @org.hibernate.annotations.NotFound(action = org.hibernate.annotations.NotFoundAction.IGNORE)
    private User user;

    @Column(name = "action", nullable = false, length = 100)
    private String action;

    @Column(name = "entity_type", nullable = false, length = 100)
    private String entityType;

    @Column(name = "entity_id", nullable = false, length = 100)
    private String entityId;

    @CreationTimestamp
    @Column(name = "timestamp", nullable = false, updatable = false)
    private Instant timestamp;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "meta", columnDefinition = "LONGTEXT")
    private Map<String, Object> meta;

    @PreUpdate
    @PreRemove
    private void preventModification() {
        throw new IllegalStateException("Audit logs are immutable");
    }
}

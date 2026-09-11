package ma.gov.micepp.ims.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.Convert;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.gov.micepp.ims.cncpp.common.CncppSubmissionView;
import ma.gov.micepp.ims.common.persistence.JsonMapConverter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@MappedSuperclass
@Getter
@Setter
@NoArgsConstructor
public abstract class CncppSubmission implements CncppSubmissionView {

    @Column(name = "politique_publique_id")
    private Integer politiquePubliqueId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "politique_publique_id", insertable = false, updatable = false)
    private PolitiquePublique refPolitiquePublique;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, insertable = false, updatable = false)
    private User user;

    @Column(name = "department_id", nullable = false)
    private Integer departmentId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id", nullable = false, insertable = false, updatable = false)
    private Department department;

    @Column(name = "status", nullable = false, length = 32)
    private String status = "in_review";

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "published_by_user_id")
    private Integer publishedByUserId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "published_by_user_id", insertable = false, updatable = false)
    private User publishedBy;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "payload", nullable = false, columnDefinition = "LONGTEXT")
    private Map<String, Object> payload = new HashMap<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}

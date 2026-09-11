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
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Convert;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.gov.micepp.ims.common.persistence.JsonMapConverter;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(
        name = "politiques_publiques",
        uniqueConstraints =
                @UniqueConstraint(
                        name = "uq_politique_dept_canonical",
                        columnNames = {"department_id", "canonical_key"}),
        indexes = {
            @Index(name = "ix_politiques_publiques_department_id", columnList = "department_id"),
            @Index(name = "ix_politiques_publiques_domain_id", columnList = "domain_id"),
            @Index(name = "ix_politiques_publiques_created_by_user_id", columnList = "created_by_user_id"),
            @Index(name = "ix_politiques_publiques_deleted_at", columnList = "deleted_at")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PolitiquePublique {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "department_id", nullable = false)
    private Integer departmentId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id", nullable = false, insertable = false, updatable = false)
    private Department department;

    @Column(name = "domain_id")
    private Integer domainId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "domain_id", insertable = false, updatable = false)
    private ObsDomain domain;

    @Column(name = "created_by_user_id", nullable = false)
    private Integer createdByUserId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by_user_id", nullable = false, insertable = false, updatable = false)
    private User createdBy;

    @Column(name = "source", nullable = false, length = 16)
    private String source;

    @Column(name = "canonical_key", nullable = false, length = 512)
    private String canonicalKey;

    @Column(name = "referentiel_title", length = 512)
    private String referentielTitle;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "policy_meta", nullable = false, columnDefinition = "LONGTEXT")
    private Map<String, Object> policyMeta = new HashMap<>();

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}

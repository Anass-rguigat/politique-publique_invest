package ma.gov.micepp.ims.observatoire.domain.entity;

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
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(
        name = "obs_policy_risk_entries",
        indexes = @Index(name = "ix_obs_policy_risk_entries_obs_policy_id", columnList = "obs_policy_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyRiskEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "obs_policy_id", nullable = false, insertable = false, updatable = false)
    private Integer obsPolicyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "obs_policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "title", nullable = false, length = 512)
    private String title;

    @Column(name = "impact", nullable = false)
    private Integer impact;

    @Column(name = "probability", nullable = false)
    private Integer probability;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "template_key", length = 16)
    private String templateKey;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}

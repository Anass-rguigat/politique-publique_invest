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
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(
        name = "obs_policy_rich_texts",
        uniqueConstraints =
                @UniqueConstraint(
                        name = "uq_obs_policy_rich_section",
                        columnNames = {"policy_id", "section"}),
        indexes = @Index(name = "ix_obs_policy_rich_texts_policy_id", columnList = "policy_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyRichText {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "policy_id", nullable = false, insertable = false, updatable = false)
    private Integer policyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "section", nullable = false, length = 32)
    private String section;

    @Column(name = "body_html", columnDefinition = "TEXT")
    private String bodyHtml;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}

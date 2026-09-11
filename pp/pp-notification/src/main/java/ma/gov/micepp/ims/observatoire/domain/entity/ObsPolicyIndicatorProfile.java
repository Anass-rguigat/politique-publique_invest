package ma.gov.micepp.ims.observatoire.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "obs_policy_indicator_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyIndicatorProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "policy_id", nullable = false, unique = true, insertable = false, updatable = false)
    private Integer policyId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "label", length = 512)
    private String label;

    @Column(name = "icon_key", length = 64)
    private String iconKey;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "domain_label_override", length = 255)
    private String domainLabelOverride;

    @Column(name = "badge_status", length = 64)
    private String badgeStatus;

    @Column(name = "badge_source", length = 255)
    private String badgeSource;

    @Column(name = "default_reference_year_id", insertable = false, updatable = false)
    private Integer defaultReferenceYearId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "default_reference_year_id")
    private ObsReferenceYear defaultReferenceYear;
}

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
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "obs_policy_regional_values",
        uniqueConstraints =
                @UniqueConstraint(
                        name = "uq_obs_policy_region_year",
                        columnNames = {"policy_id", "region_id", "reference_year_id"}),
        indexes = {
            @Index(name = "ix_obs_policy_regional_values_policy_id", columnList = "policy_id"),
            @Index(name = "ix_obs_policy_regional_values_region_id", columnList = "region_id"),
            @Index(name = "ix_obs_policy_regional_values_reference_year_id", columnList = "reference_year_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyRegionalValue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "policy_id", nullable = false, insertable = false, updatable = false)
    private Integer policyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "region_id", nullable = false, insertable = false, updatable = false)
    private Integer regionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id", nullable = false)
    private ObsRegion region;

    @Column(name = "reference_year_id", nullable = false, insertable = false, updatable = false)
    private Integer referenceYearId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reference_year_id", nullable = false)
    private ObsReferenceYear referenceYear;

    @Column(name = "value_display", length = 128)
    private String valueDisplay;

    @Column(name = "rank_override")
    private Integer rankOverride;
}

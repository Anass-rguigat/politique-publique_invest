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
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "obs_policy_indicators",
        indexes = {
            @Index(name = "ix_obs_policy_indicators_policy_id", columnList = "policy_id"),
            @Index(name = "ix_obs_policy_indicators_scope", columnList = "scope"),
            @Index(name = "ix_obs_policy_indicators_region_id", columnList = "region_id"),
            @Index(name = "ix_obs_policy_indicators_reference_year_id", columnList = "reference_year_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyIndicator {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "policy_id", nullable = false, insertable = false, updatable = false)
    private Integer policyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "scope", nullable = false, length = 16)
    private String scope;

    @Column(name = "region_id", insertable = false, updatable = false)
    private Integer regionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id")
    private ObsRegion region;

    @Column(name = "reference_year_id", insertable = false, updatable = false)
    private Integer referenceYearId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reference_year_id")
    private ObsReferenceYear referenceYear;

    @Column(name = "chart_type", nullable = false, length = 32)
    private String chartType = "line";

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "x_unit", length = 128)
    private String xUnit;

    @Column(name = "y_unit", length = 128)
    private String yUnit;

    @Column(name = "color_hex", nullable = false, length = 7)
    private String colorHex = "#006C52";

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    @OneToMany(mappedBy = "indicator", fetch = FetchType.LAZY)
    private List<ObsPolicyIndicatorPoint> points = new ArrayList<>();
}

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
        name = "obs_policy_kpis",
        indexes = {
            @Index(name = "ix_obs_policy_kpis_policy_id", columnList = "policy_id"),
            @Index(name = "ix_obs_policy_kpis_scope", columnList = "scope"),
            @Index(name = "ix_obs_policy_kpis_region_id", columnList = "region_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyKpi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "policy_id", nullable = false, insertable = false, updatable = false)
    private Integer policyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "scope", nullable = false, length = 16)
    private String scope = "national";

    @Column(name = "region_id", insertable = false, updatable = false)
    private Integer regionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id")
    private ObsRegion region;

    @Column(name = "slot")
    private Integer slot;

    @Column(name = "label", length = 255)
    private String label;

    @Column(name = "value_display", length = 128)
    private String valueDisplay;

    @Column(name = "subtitle", length = 255)
    private String subtitle;

    @Column(name = "gap_label", length = 64)
    private String gapLabel;

    @Column(name = "trend", length = 16)
    private String trend;

    @Column(name = "icon_key", length = 64)
    private String iconKey;

    @Column(name = "is_year_variable", nullable = false)
    private Boolean isYearVariable = false;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    @OneToMany(mappedBy = "kpi", fetch = FetchType.LAZY)
    private List<ObsPolicyKpiYearValue> yearValues = new ArrayList<>();
}

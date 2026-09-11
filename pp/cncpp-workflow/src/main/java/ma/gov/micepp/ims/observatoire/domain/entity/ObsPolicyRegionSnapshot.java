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
import jakarta.persistence.UniqueConstraint;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "obs_policy_region_snapshots",
        uniqueConstraints =
                @UniqueConstraint(
                        name = "uq_obs_policy_region_snapshot",
                        columnNames = {"policy_id", "region_id", "reference_year_id"}),
        indexes = {
            @Index(name = "ix_obs_policy_region_snapshots_policy_id", columnList = "policy_id"),
            @Index(name = "ix_obs_policy_region_snapshots_region_id", columnList = "region_id"),
            @Index(name = "ix_obs_policy_region_snapshots_reference_year_id", columnList = "reference_year_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyRegionSnapshot {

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

    @Column(name = "indicator_label", length = 512)
    private String indicatorLabel;

    @Column(name = "indicator_icon", length = 64)
    private String indicatorIcon;

    @Column(name = "indicator_description", columnDefinition = "TEXT")
    private String indicatorDescription;

    @Column(name = "domain_label", length = 255)
    private String domainLabel;

    @Column(name = "value_display", length = 128)
    private String valueDisplay;

    @Column(name = "delta_label", length = 128)
    private String deltaLabel;

    @Column(name = "context_html", columnDefinition = "TEXT")
    private String contextHtml;

    @Column(name = "kpi_pib", length = 128)
    private String kpiPib;

    @Column(name = "kpi_pib_sub", length = 255)
    private String kpiPibSub;

    @Column(name = "kpi_chomage", length = 128)
    private String kpiChomage;

    @Column(name = "kpi_chomage_sub", length = 255)
    private String kpiChomageSub;

    @Column(name = "kpi_scol", length = 128)
    private String kpiScol;

    @Column(name = "kpi_scol_sub", length = 255)
    private String kpiScolSub;

    @Column(name = "kpi_amo", length = 128)
    private String kpiAmo;

    @Column(name = "kpi_amo_sub", length = 255)
    private String kpiAmoSub;

    @Column(name = "ids_score")
    private Integer idsScore;

    @OneToMany(mappedBy = "snapshot", fetch = FetchType.LAZY)
    private List<ObsPolicyRegionChart> charts = new ArrayList<>();
}

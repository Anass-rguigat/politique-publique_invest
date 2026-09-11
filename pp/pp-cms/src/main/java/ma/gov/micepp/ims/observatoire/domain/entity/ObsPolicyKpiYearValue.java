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
        name = "obs_policy_kpi_year_values",
        uniqueConstraints =
                @UniqueConstraint(
                        name = "uq_obs_policy_kpi_year",
                        columnNames = {"kpi_id", "reference_year_id"}),
        indexes = {
            @Index(name = "ix_obs_policy_kpi_year_values_kpi_id", columnList = "kpi_id"),
            @Index(name = "ix_obs_policy_kpi_year_values_reference_year_id", columnList = "reference_year_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyKpiYearValue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "kpi_id", nullable = false, insertable = false, updatable = false)
    private Integer kpiId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "kpi_id", nullable = false)
    private ObsPolicyKpi kpi;

    @Column(name = "reference_year_id", nullable = false, insertable = false, updatable = false)
    private Integer referenceYearId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reference_year_id", nullable = false)
    private ObsReferenceYear referenceYear;

    @Column(name = "value_display", length = 128)
    private String valueDisplay;

    @Column(name = "subtitle", length = 255)
    private String subtitle;
}

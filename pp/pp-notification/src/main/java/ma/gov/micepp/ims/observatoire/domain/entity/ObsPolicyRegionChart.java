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
        name = "obs_policy_region_charts",
        uniqueConstraints =
                @UniqueConstraint(
                        name = "uq_obs_policy_region_chart_role",
                        columnNames = {"snapshot_id", "chart_role"}),
        indexes = @Index(name = "ix_obs_policy_region_charts_snapshot_id", columnList = "snapshot_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyRegionChart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "snapshot_id", nullable = false, insertable = false, updatable = false)
    private Integer snapshotId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "snapshot_id", nullable = false)
    private ObsPolicyRegionSnapshot snapshot;

    @Column(name = "chart_role", nullable = false, length = 32)
    private String chartRole;

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "subtitle", length = 255)
    private String subtitle;

    @Column(name = "legend_label", length = 512)
    private String legendLabel;

    @Column(name = "x_axis_label", length = 128)
    private String xAxisLabel;

    @Column(name = "y_axis_label", length = 128)
    private String yAxisLabel;

    @OneToMany(mappedBy = "chart", fetch = FetchType.LAZY)
    private List<ObsPolicyRegionChartPoint> points = new ArrayList<>();
}

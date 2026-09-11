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
        name = "obs_policy_charts",
        uniqueConstraints =
                @UniqueConstraint(
                        name = "uq_obs_policy_chart_role",
                        columnNames = {"policy_id", "chart_role"}),
        indexes = @Index(name = "ix_obs_policy_charts_policy_id", columnList = "policy_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyChart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "policy_id", nullable = false, insertable = false, updatable = false)
    private Integer policyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "chart_role", nullable = false, length = 32)
    private String chartRole;

    @Column(name = "title", length = 255)
    private String title;

    @Column(name = "subtitle", length = 255)
    private String subtitle;

    @Column(name = "badge_label", length = 64)
    private String badgeLabel;

    @Column(name = "x_axis_label", length = 128)
    private String xAxisLabel;

    @Column(name = "y_axis_label", length = 128)
    private String yAxisLabel;

    @Column(name = "color_hex", nullable = false, length = 7)
    private String colorHex = "#006C52";

    @Column(name = "chart_type", nullable = false, length = 16)
    private String chartType = "line";

    @OneToMany(mappedBy = "chart", fetch = FetchType.LAZY)
    private List<ObsPolicyChartPoint> points = new ArrayList<>();
}

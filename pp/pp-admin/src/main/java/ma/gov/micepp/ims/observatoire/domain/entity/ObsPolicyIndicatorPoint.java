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
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "obs_policy_indicator_points",
        indexes = @Index(name = "ix_obs_policy_indicator_points_indicator_id", columnList = "indicator_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyIndicatorPoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "indicator_id", nullable = false, insertable = false, updatable = false)
    private Integer indicatorId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "indicator_id", nullable = false)
    private ObsPolicyIndicator indicator;

    @Column(name = "label", nullable = false, length = 128)
    private String label;

    @Column(name = "value_numeric", nullable = false, precision = 12, scale = 4)
    private BigDecimal valueNumeric;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;
}

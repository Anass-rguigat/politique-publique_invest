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
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "obs_policy_analysis_tiles",
        indexes = @Index(name = "ix_obs_policy_analysis_tiles_policy_id", columnList = "policy_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyAnalysisTile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "policy_id", nullable = false, insertable = false, updatable = false)
    private Integer policyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "label", length = 255)
    private String label;

    @Column(name = "value_display", length = 128)
    private String valueDisplay;

    @Column(name = "subtitle", length = 255)
    private String subtitle;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;
}

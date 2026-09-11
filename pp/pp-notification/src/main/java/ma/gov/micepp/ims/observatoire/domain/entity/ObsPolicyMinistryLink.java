package ma.gov.micepp.ims.observatoire.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "obs_policy_ministry_links")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyMinistryLink {

    @EmbeddedId
    private ObsPolicyMinistryLinkId id = new ObsPolicyMinistryLinkId();

    @MapsId("policyId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @MapsId("ministryId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ministry_id", nullable = false)
    private ObsMinistry ministry;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;
}

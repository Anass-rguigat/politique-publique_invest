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
@Table(name = "obs_policy_domain_links")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyDomainLink {

    @EmbeddedId
    private ObsPolicyDomainLinkId id = new ObsPolicyDomainLinkId();

    @MapsId("policyId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @MapsId("domainId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "domain_id", nullable = false)
    private ObsDomain domain;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;
}

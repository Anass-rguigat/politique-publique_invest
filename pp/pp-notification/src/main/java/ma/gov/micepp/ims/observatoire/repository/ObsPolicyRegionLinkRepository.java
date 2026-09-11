package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyRegionLink;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyRegionLinkRepository extends JpaRepository<ObsPolicyRegionLink, Integer> {
    List<ObsPolicyRegionLink> findByPolicyIdOrderBySortOrderAsc(Integer policyId);

    void deleteByPolicyId(Integer policyId);
}

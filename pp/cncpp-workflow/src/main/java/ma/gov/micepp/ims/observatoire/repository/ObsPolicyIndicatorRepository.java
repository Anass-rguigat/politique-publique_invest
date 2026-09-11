package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyIndicator;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyIndicatorRepository extends JpaRepository<ObsPolicyIndicator, Integer> {
    List<ObsPolicyIndicator> findByPolicyIdOrderBySortOrderAsc(Integer policyId);

    void deleteByPolicyId(Integer policyId);
}

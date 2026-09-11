package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyAnalysisTile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyAnalysisTileRepository extends JpaRepository<ObsPolicyAnalysisTile, Integer> {
    List<ObsPolicyAnalysisTile> findByPolicyIdOrderBySortOrderAsc(Integer policyId);

    void deleteByPolicyId(Integer policyId);
}

package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyKpi;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyKpiRepository extends JpaRepository<ObsPolicyKpi, Integer> {
    List<ObsPolicyKpi> findByPolicyIdOrderBySortOrderAsc(Integer policyId);

    void deleteByPolicyId(Integer policyId);
}

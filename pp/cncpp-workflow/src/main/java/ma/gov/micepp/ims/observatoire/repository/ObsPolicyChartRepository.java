package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyChart;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyChartRepository extends JpaRepository<ObsPolicyChart, Integer> {
    List<ObsPolicyChart> findByPolicyId(Integer policyId);

    void deleteByPolicyId(Integer policyId);
}

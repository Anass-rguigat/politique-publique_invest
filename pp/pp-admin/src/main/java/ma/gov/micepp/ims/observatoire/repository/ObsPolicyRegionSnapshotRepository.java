package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyRegionSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyRegionSnapshotRepository extends JpaRepository<ObsPolicyRegionSnapshot, Integer> {
    List<ObsPolicyRegionSnapshot> findByPolicyIdAndReferenceYearId(Integer policyId, Integer referenceYearId);

    void deleteByPolicyId(Integer policyId);
}

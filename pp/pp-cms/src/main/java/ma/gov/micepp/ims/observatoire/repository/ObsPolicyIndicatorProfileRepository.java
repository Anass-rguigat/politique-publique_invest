package ma.gov.micepp.ims.observatoire.repository;

import java.util.Optional;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyIndicatorProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyIndicatorProfileRepository extends JpaRepository<ObsPolicyIndicatorProfile, Integer> {
    Optional<ObsPolicyIndicatorProfile> findByPolicyId(Integer policyId);
}

package ma.gov.invest.pfe.parcours.scenario.repository;

import ma.gov.invest.pfe.parcours.scenario.entity.Scenario;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ScenarioRepository extends JpaRepository<Scenario, Long>, JpaSpecificationExecutor<Scenario> {

    Optional<Scenario> findByActivityIdAndInvestmentProjectIdAndLandTypeIdAndNationalityId(
            Long activityId, Long projectId, Long landTypeId, Long nationalityId);

    boolean existsByActivityIdAndInvestmentProjectIdAndLandTypeIdAndNationalityId(
            Long activityId, Long projectId, Long landTypeId, Long nationalityId);

    boolean existsByActivityIdAndInvestmentProjectIdAndLandTypeIdAndNationalityIdAndIdNot(
            Long activityId, Long projectId, Long landTypeId, Long nationalityId, Long id);

    long countByActiveTrue();

    boolean existsBySectorId(Long sectorId);

    boolean existsByActivityId(Long activityId);

    boolean existsByInvestmentProjectId(Long projectId);

    boolean existsByLandTypeId(Long landTypeId);

    boolean existsByNationalityId(Long nationalityId);
}

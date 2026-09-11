package ma.gov.invest.pfe.parcours.scenario.repository;

import ma.gov.invest.pfe.parcours.scenario.entity.ScenarioAuthorization;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ScenarioAuthorizationRepository extends JpaRepository<ScenarioAuthorization, Long> {
    List<ScenarioAuthorization> findByScenarioIdOrderByStepOrderAsc(Long scenarioId);

    List<ScenarioAuthorization> findByAuthorizationId(Long authorizationId);

    void deleteByScenarioId(Long scenarioId);

    @Query("select (count(s) > 0) from ScenarioAuthorization s where s.authorization.id = :authorizationId")
    boolean existsByAuthorizationId(@Param("authorizationId") Long authorizationId);

    long count();
}

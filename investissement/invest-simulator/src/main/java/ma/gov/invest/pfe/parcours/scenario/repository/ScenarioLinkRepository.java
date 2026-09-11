package ma.gov.invest.pfe.parcours.scenario.repository;

import ma.gov.invest.pfe.parcours.scenario.entity.ScenarioLink;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScenarioLinkRepository extends JpaRepository<ScenarioLink, Long> {
    void deleteByScenarioId(Long scenarioId);
}

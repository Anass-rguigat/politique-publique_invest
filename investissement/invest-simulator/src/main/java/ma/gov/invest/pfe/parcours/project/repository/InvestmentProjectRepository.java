package ma.gov.invest.pfe.parcours.project.repository;

import ma.gov.invest.pfe.parcours.project.entity.InvestmentProject;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvestmentProjectRepository extends JpaRepository<InvestmentProject, Long> {
    @EntityGraph(attributePaths = {"activity", "activity.sector"})
    Page<InvestmentProject> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"activity", "activity.sector"})
    Page<InvestmentProject> findByNameContainingIgnoreCase(String name, Pageable pageable);

    @EntityGraph(attributePaths = {"activity", "activity.sector"})
    Page<InvestmentProject> findByActivityId(Long activityId, Pageable pageable);

    @EntityGraph(attributePaths = {"activity", "activity.sector"})
    Page<InvestmentProject> findByActivityIdAndNameContainingIgnoreCase(Long activityId, String name, Pageable pageable);

    List<InvestmentProject> findByActivityIdAndActiveTrueOrderByNameAsc(Long activityId);

    boolean existsByActivityId(Long activityId);

    Optional<InvestmentProject> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    long countByActiveTrue();
}

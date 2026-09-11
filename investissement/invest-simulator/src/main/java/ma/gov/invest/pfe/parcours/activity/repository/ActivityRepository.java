package ma.gov.invest.pfe.parcours.activity.repository;

import ma.gov.invest.pfe.parcours.activity.entity.Activity;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityRepository extends JpaRepository<Activity, Long> {
    @EntityGraph(attributePaths = "sector")
    Page<Activity> findAll(Pageable pageable);

    @EntityGraph(attributePaths = "sector")
    Page<Activity> findByNameContainingIgnoreCase(String name, Pageable pageable);

    @EntityGraph(attributePaths = "sector")
    Page<Activity> findBySectorId(Long sectorId, Pageable pageable);

    @EntityGraph(attributePaths = "sector")
    Page<Activity> findBySectorIdAndNameContainingIgnoreCase(Long sectorId, String name, Pageable pageable);

    List<Activity> findBySectorIdAndActiveTrueOrderByNameAsc(Long sectorId);

    boolean existsBySectorId(Long sectorId);

    Optional<Activity> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    long countByActiveTrue();
}

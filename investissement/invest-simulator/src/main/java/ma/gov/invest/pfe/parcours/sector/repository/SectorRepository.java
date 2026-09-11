package ma.gov.invest.pfe.parcours.sector.repository;

import ma.gov.invest.pfe.parcours.sector.entity.Sector;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SectorRepository extends JpaRepository<Sector, Long> {
    List<Sector> findByActiveTrueOrderByNameAsc();

    Page<Sector> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Optional<Sector> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    long countByActiveTrue();
}

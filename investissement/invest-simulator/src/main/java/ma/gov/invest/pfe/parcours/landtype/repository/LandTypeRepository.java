package ma.gov.invest.pfe.parcours.landtype.repository;

import ma.gov.invest.pfe.parcours.landtype.entity.LandType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LandTypeRepository extends JpaRepository<LandType, Long> {
    List<LandType> findByActiveTrueOrderByNameAsc();

    Page<LandType> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Optional<LandType> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    long countByActiveTrue();
}

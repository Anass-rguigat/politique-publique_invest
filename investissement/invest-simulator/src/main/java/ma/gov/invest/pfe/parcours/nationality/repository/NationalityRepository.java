package ma.gov.invest.pfe.parcours.nationality.repository;

import ma.gov.invest.pfe.parcours.nationality.entity.Nationality;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NationalityRepository extends JpaRepository<Nationality, Long> {
    List<Nationality> findByActiveTrueOrderByNameAsc();

    Page<Nationality> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Optional<Nationality> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    long countByActiveTrue();
}

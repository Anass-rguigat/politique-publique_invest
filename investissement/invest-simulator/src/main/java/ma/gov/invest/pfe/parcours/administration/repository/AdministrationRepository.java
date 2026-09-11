package ma.gov.invest.pfe.parcours.administration.repository;

import ma.gov.invest.pfe.parcours.administration.entity.Administration;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdministrationRepository extends JpaRepository<Administration, Long> {
    Page<Administration> findByNameContainingIgnoreCase(String name, Pageable pageable);
    Optional<Administration> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    long countByActiveTrue();
}

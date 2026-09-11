package ma.gov.invest.pfe.parcours.document.repository;

import ma.gov.invest.pfe.parcours.document.entity.RequiredDocument;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentRepository extends JpaRepository<RequiredDocument, Long> {
    Page<RequiredDocument> findByNameContainingIgnoreCase(String name, Pageable pageable);
    Optional<RequiredDocument> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    long countByActiveTrue();
}

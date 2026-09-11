package ma.gov.invest.pfe.parcours.authorization.repository;

import ma.gov.invest.pfe.parcours.authorization.entity.AuthorizationEntity;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuthorizationRepository extends JpaRepository<AuthorizationEntity, Long> {
    @EntityGraph(attributePaths = "administration")
    Page<AuthorizationEntity> findAll(Pageable pageable);

    @EntityGraph(attributePaths = "administration")
    Page<AuthorizationEntity> findByNameContainingIgnoreCase(String name, Pageable pageable);

    Optional<AuthorizationEntity> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    boolean existsByAdministrationId(Long administrationId);

    long countByActiveTrue();
}

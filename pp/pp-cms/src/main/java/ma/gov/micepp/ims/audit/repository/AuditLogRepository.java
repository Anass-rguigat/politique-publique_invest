package ma.gov.micepp.ims.audit.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import ma.gov.micepp.ims.domain.entity.AuditLog;
import ma.gov.micepp.ims.domain.entity.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface AuditLogRepository extends JpaRepository<AuditLog, Integer>, JpaSpecificationExecutor<AuditLog> {

    @EntityGraph(attributePaths = {"user", "user.role", "user.department"})
    Optional<AuditLog> findWithUserById(Integer id);

    @EntityGraph(attributePaths = {"user", "user.role", "user.department"})
    List<AuditLog> findTop15ByOrderByTimestampDesc();

    @EntityGraph(attributePaths = {"user"})
    List<AuditLog> findByTimestampGreaterThanEqual(Instant since);

    long countByTimestampGreaterThanEqual(Instant since);

    long countByActionAndTimestampGreaterThanEqual(String action, Instant since);

    @Query("SELECT DISTINCT a.entityType FROM AuditLog a WHERE a.entityType IS NOT NULL ORDER BY a.entityType ASC")
    List<String> findDistinctEntityTypes();

    @Query("SELECT DISTINCT a.action FROM AuditLog a WHERE a.action IS NOT NULL ORDER BY a.action ASC")
    List<String> findDistinctActions();

    Optional<AuditLog> findFirstByUserIdAndActionAndEntityTypeOrderByTimestampDesc(
            Integer userId, String action, String entityType);

    java.util.List<AuditLog> findByEntityTypeAndEntityIdOrderByTimestampDesc(String entityType, String entityId);
}

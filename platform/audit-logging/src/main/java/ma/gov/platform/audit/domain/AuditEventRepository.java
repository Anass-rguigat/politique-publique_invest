package ma.gov.platform.audit.domain;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuditEventRepository extends JpaRepository<AuditEventEntity, Long> {

    boolean existsBySourceSystemAndLegacyId(String sourceSystem, String legacyId);

    java.util.Optional<AuditEventEntity> findBySourceSystemAndLegacyId(String sourceSystem, String legacyId);

    @Query("""
        SELECT e FROM AuditEventEntity e
        WHERE (:source IS NULL OR e.sourceSystem = :source)
          AND (:action IS NULL OR e.action = :action)
          AND (:entityType IS NULL OR e.entityType = :entityType)
        ORDER BY e.eventAt DESC
        """)
    Page<AuditEventEntity> search(
        @Param("source") String source,
        @Param("action") String action,
        @Param("entityType") String entityType,
        Pageable pageable);
}

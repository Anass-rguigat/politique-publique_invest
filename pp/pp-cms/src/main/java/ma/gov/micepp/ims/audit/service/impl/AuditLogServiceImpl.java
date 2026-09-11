package ma.gov.micepp.ims.audit.service.impl;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import ma.gov.micepp.ims.audit.dto.AuditLogFiltersResponse;
import ma.gov.micepp.ims.audit.dto.AuditLogResponse;
import ma.gov.micepp.ims.audit.mapper.AuditLogMapper;
import ma.gov.micepp.ims.audit.repository.AuditLogRepository;
import ma.gov.micepp.ims.audit.service.AuditLogService;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.domain.constants.AuditConstants;
import ma.gov.micepp.ims.domain.entity.AuditLog;
import ma.gov.micepp.ims.domain.entity.User;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final AuditLogMapper auditLogMapper;
    private final SecurityUtils securityUtils;

    public AuditLogServiceImpl(
            AuditLogRepository auditLogRepository, AuditLogMapper auditLogMapper, SecurityUtils securityUtils) {
        this.auditLogRepository = auditLogRepository;
        this.auditLogMapper = auditLogMapper;
        this.securityUtils = securityUtils;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditLogResponse> listLogs(
            String q, String entityType, String action, Integer userId, Integer limit) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);

        int effectiveLimit = Math.min(Math.max(limit == null ? 500 : limit, 1), 2000);
        Specification<AuditLog> spec = buildSpecification(q, entityType, action, userId);
        return auditLogRepository
                .findAll(
                        spec,
                        PageRequest.of(0, effectiveLimit, Sort.by(Sort.Direction.DESC, "timestamp")))
                .stream()
                .map(auditLogMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AuditLogFiltersResponse logFilters() {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        return AuditLogFiltersResponse.builder()
                .entityTypes(auditLogRepository.findDistinctEntityTypes())
                .actions(auditLogRepository.findDistinctActions())
                .knownEntityTypes(AuditConstants.KNOWN_ENTITY_TYPES)
                .knownActions(AuditConstants.KNOWN_AUDIT_ACTIONS)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuditLogResponse getLog(Integer logId) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        AuditLog log = auditLogRepository
                .findWithUserById(logId)
                .orElseThrow(() -> new NotFoundException("Journal introuvable"));
        return auditLogMapper.toResponse(log);
    }

    private Specification<AuditLog> buildSpecification(
            String q, String entityType, String action, Integer userId) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String like = "%" + q.strip().toLowerCase() + "%";
                Join<AuditLog, User> userJoin = root.join("user", JoinType.LEFT);
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("entityId")), like),
                        cb.like(cb.lower(root.get("entityType")), like),
                        cb.like(cb.lower(root.get("action")), like),
                        cb.like(cb.lower(userJoin.get("username")), like),
                        cb.like(cb.lower(userJoin.get("email")), like),
                        cb.like(cb.lower(userJoin.get("fullName")), like)));
            }
            if (entityType != null && !entityType.isBlank()) {
                predicates.add(cb.equal(root.get("entityType"), entityType));
            }
            if (action != null && !action.isBlank()) {
                predicates.add(cb.equal(root.get("action"), action));
            }
            if (userId != null) {
                predicates.add(cb.equal(root.get("userId"), userId));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}

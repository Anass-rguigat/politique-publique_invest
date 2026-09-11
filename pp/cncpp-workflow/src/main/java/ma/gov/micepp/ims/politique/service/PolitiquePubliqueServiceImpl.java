package ma.gov.micepp.ims.politique.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import ma.gov.micepp.ims.admin.repository.PolitiquePubliqueRepository;
import ma.gov.micepp.ims.common.exception.ConflictException;
import ma.gov.micepp.ims.common.exception.ForbiddenException;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.exception.UnprocessableEntityException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.common.security.CurrentUserService;
import ma.gov.micepp.ims.common.security.RbacService;
import ma.gov.micepp.ims.cncpp.common.CncppAuditHelper;
import ma.gov.micepp.ims.cncpp.common.CncppCadrageContextService;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.politique.dto.PolitiqueEnsureRequest;
import ma.gov.micepp.ims.politique.dto.PolitiquePatchRequest;
import ma.gov.micepp.ims.politique.dto.ValidatePolicyMetaRequest;
import ma.gov.micepp.ims.politique.mapper.PolitiquePubliqueMapper;
import ma.gov.micepp.ims.politique.support.PolitiqueMetaSupport;
import ma.gov.micepp.ims.politique.support.PolitiqueReplicaSync;
import ma.gov.micepp.ims.audit.repository.AuditLogRepository;
import ma.gov.micepp.ims.domain.entity.AuditLog;
import ma.gov.micepp.ims.politique.support.PolitiqueHistorySupport;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PolitiquePubliqueServiceImpl implements PolitiquePubliqueService {

    private static final String INTITULE_DUPLICATE_MSG =
            "Une politique publique active de votre département porte déjà cet intitulé. "
                    + "Utilisez un intitulé différent, ou le même intitulé est autorisé uniquement pour un autre département.";

    private final PolitiquePubliqueRepository repository;
    private final CurrentUserService currentUserService;
    private final RbacService rbacService;
    private final PolitiquePubliqueMapper mapper;
    private final CncppAuditHelper auditHelper;
    private final PolitiqueReplicaSync politiqueReplicaSync;
    private final AuditLogRepository auditLogRepository;
    private final CncppCadrageContextService cadrageContextService;

    public PolitiquePubliqueServiceImpl(
            PolitiquePubliqueRepository repository,
            CurrentUserService currentUserService,
            RbacService rbacService,
            PolitiquePubliqueMapper mapper,
            CncppAuditHelper auditHelper,
            PolitiqueReplicaSync politiqueReplicaSync,
            AuditLogRepository auditLogRepository,
            CncppCadrageContextService cadrageContextService) {
        this.repository = repository;
        this.currentUserService = currentUserService;
        this.rbacService = rbacService;
        this.mapper = mapper;
        this.auditHelper = auditHelper;
        this.politiqueReplicaSync = politiqueReplicaSync;
        this.auditLogRepository = auditLogRepository;
        this.cadrageContextService = cadrageContextService;
    }

    @Override
    public Map<String, Object> list(boolean archived) {
        User user = currentUserService.requireCurrentUser();
        if (archived && !rbacService.canViewArchiveList(user)) {
            throw new ForbiddenException("Les créateurs ne peuvent pas consulter les archives.");
        }
        Specification<PolitiquePublique> scope = rbacService.politiqueListScope(user);
        Specification<PolitiquePublique> archivedSpec = archived
                ? (root, q, cb) -> cb.isNotNull(root.get("deletedAt"))
                : (root, q, cb) -> cb.isNull(root.get("deletedAt"));
        List<PolitiquePublique> rows = repository.findAll(scope.and(archivedSpec)).stream()
                .sorted((a, b) -> b.getUpdatedAt().compareTo(a.getUpdatedAt()))
                .toList();
        return Map.of("items", rows.stream().map(mapper::toListItem).collect(Collectors.toList()));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getById(int politiqueId, boolean archivedOk) {
        User user = currentUserService.requireCurrentUser();
        PolitiquePublique pol = rbacService.politiqueForActor(user, politiqueId, true);
        if (pol == null) {
            throw new NotFoundException("Politique introuvable");
        }
        if (pol.getDeletedAt() != null && !archivedOk) {
            throw new NotFoundException("Politique archivée");
        }
        if (pol.getDeletedAt() != null && !rbacService.canViewArchiveList(user)) {
            throw new NotFoundException("Politique introuvable");
        }
        return enrichDetail(pol);
    }

    @Override
    public Map<String, Object> archiveEligibility(int politiqueId) {
        User user = currentUserService.requireCurrentUser();
        PolitiquePublique pol = rbacService.politiqueForActor(user, politiqueId, false);
        if (pol == null) {
            throw new NotFoundException("Politique introuvable ou archivée");
        }
        return Map.of("canArchive", true, "assignmentKinds", List.of());
    }

    @Override
    @Transactional
    public Map<String, Object> patch(int politiqueId, PolitiquePatchRequest request) {
        User user = currentUserService.requireCurrentUser();
        PolitiquePublique pol = rbacService.politiqueForActor(user, politiqueId, false);
        if (pol == null) {
            throw new NotFoundException("Politique introuvable ou archivée");
        }
        if (!rbacService.canWritePolitique(user, pol)) {
            throw new ForbiddenException();
        }
        Map<String, Object> merged = mergePolicyMeta(pol.getPolicyMeta(), request.policyMeta());
        Integer domainId = resolveDomainId(request.domainId(), request.domain_id(), merged);
        merged.remove("ministerePorteur");
        applyCanonical(pol, merged, domainId);
        assertNoIntituleDuplicate(user.getDepartmentId(), PolitiqueMetaSupport.resolvedIntitule(merged), pol.getId());
        pol.setPolicyMeta(merged);
        String title = PolitiqueMetaSupport.resolvedIntitule(merged);
        PolitiqueHistorySupport.append(pol, "updated", user, PolitiqueHistorySupport.summaryFor("updated", title), null);
        pol.setUpdatedAt(Instant.now());
        repository.save(pol);
        repository.flush();
        politiqueReplicaSync.upsert(pol);
        auditHelper.auditPolitique(
                user.getId(), "update", pol.getId(), Map.of("title", PolitiqueMetaSupport.resolvedIntitule(merged)));
        return mapper.toDetail(pol);
    }

    @Override
    @Transactional
    public Map<String, Object> delete(int politiqueId) {
        User user = currentUserService.requireCurrentUser();
        PolitiquePublique pol = rbacService.politiqueForActor(user, politiqueId, false);
        if (pol == null) {
            throw new NotFoundException("Politique introuvable");
        }
        if (!rbacService.canWritePolitique(user, pol)) {
            throw new ForbiddenException();
        }
        String title = PolitiqueMetaSupport.resolvedIntitule(pol.getPolicyMeta());
        softArchive(pol);
        PolitiqueHistorySupport.append(pol, "deleted", user, PolitiqueHistorySupport.summaryFor("deleted", title), null);
        repository.save(pol);
        repository.flush();
        politiqueReplicaSync.upsert(pol);
        auditHelper.auditPolitique(
                user.getId(),
                "archive",
                pol.getId(),
                Map.of("title", PolitiqueMetaSupport.resolvedIntitule(pol.getPolicyMeta())));
        return mapper.toDetail(pol);
    }

    @Override
    @Transactional
    public Map<String, Object> restore(int politiqueId) {
        User user = currentUserService.requireCurrentUser();
        PolitiquePublique pol = rbacService.politiqueForActor(user, politiqueId, true);
        if (pol == null || pol.getDeletedAt() == null) {
            throw new NotFoundException("Politique archivée introuvable");
        }
        if (!rbacService.canRestorePolitique(user, pol)) {
            throw new ForbiddenException();
        }
        String title = PolitiqueMetaSupport.resolvedIntitule(pol.getPolicyMeta());
        pol.setDeletedAt(null);
        PolitiqueHistorySupport.append(pol, "restored", user, PolitiqueHistorySupport.summaryFor("restored", title), null);
        pol.setUpdatedAt(Instant.now());
        repository.save(pol);
        repository.flush();
        politiqueReplicaSync.upsert(pol);
        auditHelper.auditPolitique(
                user.getId(), "restore", pol.getId(), Map.of("title", PolitiqueMetaSupport.resolvedIntitule(pol.getPolicyMeta())));
        return mapper.toDetail(pol);
    }

    @Override
    public Map<String, Object> validatePolicyMeta(ValidatePolicyMetaRequest request) {
        User user = currentUserService.requireCurrentUser();
        Map<String, Object> pm = cleanPublicMeta(request.policyMeta());
        String title = PolitiqueMetaSupport.resolvedIntitule(pm);
        if (title.isBlank()) {
            throw new ValidationException("L'intitulé est obligatoire.");
        }
        Integer exclude = parseOptionalInt(request.excludePolitiqueId());
        assertNoIntituleDuplicate(user.getDepartmentId(), title, exclude);
        return Map.of("ok", true);
    }

    @Override
    @Transactional
    public Map<String, Object> ensure(PolitiqueEnsureRequest request) {
        User user = currentUserService.requireCurrentUser();
        if (!rbacService.canCreatePolitique(user)) {
            throw new ForbiddenException();
        }
        Map<String, Object> incoming = cleanPublicMeta(request.policyMeta());
        Integer domainId = resolveDomainId(request.domainId(), request.domain_id(), incoming);
        incoming.remove("ministerePorteur");
        PolitiqueMetaSupport.CanonicalResult canonical = PolitiqueMetaSupport.canonicalFromPolicyMeta(incoming);
        String title = PolitiqueMetaSupport.resolvedIntitule(incoming);
        PolitiquePublique existing = repository
                .findByDepartmentIdAndCanonicalKeyAndDeletedAtIsNull(user.getDepartmentId(), canonical.canonicalKey())
                .orElse(null);
        if (existing != null) {
            if (!rbacService.canWritePolitique(user, existing)) {
                throw new ForbiddenException();
            }
            assertNoIntituleDuplicate(user.getDepartmentId(), title, existing.getId());
            Map<String, Object> merged = mergePolicyMeta(existing.getPolicyMeta(), incoming);
            existing.setPolicyMeta(merged);
            existing.setDomainId(domainId);
            PolitiqueHistorySupport.append(
                    existing, "updated", user, PolitiqueHistorySupport.summaryFor("updated", title), null);
            existing.setUpdatedAt(Instant.now());
            repository.save(existing);
            repository.flush();
            politiqueReplicaSync.upsert(existing);
            auditHelper.auditPolitique(user.getId(), "update", existing.getId(), Map.of("title", title));
            return mapper.toListItem(existing);
        }
        if (title.isBlank()) {
            throw new ValidationException("L'intitulé est obligatoire pour créer une politique publique.");
        }
        assertNoIntituleDuplicate(user.getDepartmentId(), title, null);
        PolitiquePublique created = new PolitiquePublique();
        created.setDepartmentId(user.getDepartmentId());
        created.setDepartment(user.getDepartment());
        created.setCreatedByUserId(user.getId());
        created.setCreatedBy(user);
        created.setDomainId(domainId);
        created.setSource(canonical.source());
        created.setCanonicalKey(canonical.canonicalKey());
        created.setReferentielTitle("referentiel".equals(canonical.source()) ? title : null);
        created.setPolicyMeta(new LinkedHashMap<>(incoming));
        PolitiqueHistorySupport.append(
                created, "created", user, PolitiqueHistorySupport.summaryFor("created", title), null);
        created.setDeletedAt(null);
        created.setCreatedAt(Instant.now());
        created.setUpdatedAt(Instant.now());
        repository.save(created);
        repository.flush();
        politiqueReplicaSync.upsert(created);
        auditHelper.auditPolitique(user.getId(), "create", created.getId(), Map.of("title", title));
        Map<String, Object> out = new LinkedHashMap<>(mapper.toListItem(created));
        out.put("_httpStatus", "201");
        return out;
    }

    @Override
    public Map<String, Object> cadrageContext(int politiqueId) {
        User user = currentUserService.requireCurrentUser();
        PolitiquePublique pol = rbacService.politiqueForActor(user, politiqueId, false);
        if (pol == null) {
            throw new NotFoundException("Politique introuvable");
        }
        return cadrageContextService.build(pol);
    }

    private Map<String, Object> enrichDetail(PolitiquePublique pol) {
        Map<String, Object> detail = mapper.toDetail(pol);
        Object hist = detail.get("history");
        if (hist instanceof List<?> list && !list.isEmpty()) {
            return detail;
        }
        List<Map<String, Object>> fromAudit = historyFromAudit(pol);
        if (!fromAudit.isEmpty()) {
            detail.put("history", fromAudit);
        } else if (pol.getCreatedAt() != null) {
            detail.put(
                    "history",
                    List.of(PolitiqueHistorySupport.entry(
                            "created",
                            pol.getCreatedBy(),
                            PolitiqueHistorySupport.summaryFor(
                                    "created", PolitiqueMetaSupport.resolvedIntitule(pol.getPolicyMeta())),
                            null,
                            pol.getCreatedAt())));
        }
        return detail;
    }

    private List<Map<String, Object>> historyFromAudit(PolitiquePublique pol) {
        List<AuditLog> logs = auditLogRepository.findByEntityTypeAndEntityIdOrderByTimestampDesc(
                "politique_publique", String.valueOf(pol.getId()));
        List<Map<String, Object>> out = new ArrayList<>();
        for (AuditLog log : logs) {
            String ui = PolitiqueHistorySupport.uiAction(log.getAction());
            Object title = log.getMeta() != null ? log.getMeta().get("title") : null;
            out.add(PolitiqueHistorySupport.entry(
                    ui,
                    log.getUser(),
                    PolitiqueHistorySupport.summaryFor(ui, title == null ? null : String.valueOf(title)),
                    null,
                    log.getTimestamp()));
        }
        return out;
    }

    private void applyCanonical(PolitiquePublique pol, Map<String, Object> merged, Integer domainId) {
        PolitiqueMetaSupport.CanonicalResult canonical = PolitiqueMetaSupport.canonicalFromPolicyMeta(merged);
        repository.findByDepartmentIdAndCanonicalKeyAndDeletedAtIsNull(pol.getDepartmentId(), canonical.canonicalKey())
                .filter(other -> !other.getId().equals(pol.getId()))
                .ifPresent(x -> {
                    throw new ConflictException(
                            "Une autre politique publique active correspond déjà à ces informations de rattachement.");
                });
        pol.setCanonicalKey(canonical.canonicalKey());
        pol.setSource(canonical.source());
        pol.setDomainId(domainId);
        String title = PolitiqueMetaSupport.resolvedIntitule(merged);
        pol.setReferentielTitle("referentiel".equals(canonical.source()) ? title : null);
    }

    private void assertNoIntituleDuplicate(Integer departmentId, String title, Integer excludeId) {
        String norm = PolitiqueMetaSupport.normalizeIntituleForCompare(title);
        if (norm.isEmpty()) return;
        for (PolitiquePublique p : repository.findByDepartmentIdAndDeletedAtIsNull(departmentId)) {
            if (excludeId != null && excludeId.equals(p.getId())) continue;
            String other = PolitiqueMetaSupport.normalizeIntituleForCompare(
                    PolitiqueMetaSupport.resolvedIntitule(p.getPolicyMeta()));
            if (norm.equals(other)) {
                throw new UnprocessableEntityException(
                        "Une politique publique active de votre département porte déjà cet intitulé. "
                                + "Utilisez un intitulé différent, ou le même intitulé est autorisé uniquement pour un autre département.",
                        "politique_intitule_duplicate",
                        Map.of(
                                "policyMeta",
                                Map.of(
                                        "intituleAutre", INTITULE_DUPLICATE_MSG,
                                        "intitulePolitique", INTITULE_DUPLICATE_MSG)));
            }
        }
    }

    private Map<String, Object> mergePolicyMeta(Map<String, Object> oldRaw, Map<String, Object> incoming) {
        Map<String, Object> old = oldRaw == null ? new LinkedHashMap<>() : new LinkedHashMap<>(oldRaw);
        Map<String, Object> clean = cleanPublicMeta(incoming);
        Map<String, Object> reserved = new LinkedHashMap<>();
        old.forEach((k, v) -> {
            if (k.startsWith("_")) reserved.put(k, v);
        });
        Map<String, Object> merged = new LinkedHashMap<>(clean);
        merged.putAll(reserved);
        return merged;
    }

    private Map<String, Object> cleanPublicMeta(Map<String, Object> pm) {
        if (pm == null) return new LinkedHashMap<>();
        Map<String, Object> out = new LinkedHashMap<>();
        pm.forEach((k, v) -> {
            if (!k.startsWith("_")) out.put(k, v);
        });
        return out;
    }

    private Integer resolveDomainId(Object domainId, Object domain_id, Map<String, Object> incoming) {
        Object raw = domainId != null ? domainId : domain_id;
        if (raw == null) raw = incoming.get("domainId");
        if (raw == null || "".equals(raw) || "0".equals(String.valueOf(raw))) {
            throw new ValidationException("Le domaine d'action est obligatoire.");
        }
        try {
            return Integer.parseInt(String.valueOf(raw));
        } catch (NumberFormatException ex) {
            throw new ValidationException("Domaine invalide.");
        }
    }

    private Integer parseOptionalInt(Object raw) {
        if (raw == null || "".equals(String.valueOf(raw))) return null;
        try {
            return Integer.parseInt(String.valueOf(raw));
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private void softArchive(PolitiquePublique pol) {
        if (pol.getDeletedAt() != null) return;
        Map<String, Object> pm = new LinkedHashMap<>(pol.getPolicyMeta() == null ? Map.of() : pol.getPolicyMeta());
        pm.put("_canonicalKeyBeforeArchive", pol.getCanonicalKey());
        pol.setPolicyMeta(pm);
        pol.setCanonicalKey("arch:" + pol.getId() + ":" + pol.getCanonicalKey().hashCode());
        pol.setDeletedAt(Instant.now());
    }
}

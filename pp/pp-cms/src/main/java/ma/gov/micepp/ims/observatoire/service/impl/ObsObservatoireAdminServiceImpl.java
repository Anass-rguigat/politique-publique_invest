package ma.gov.micepp.ims.observatoire.service.impl;

import jakarta.persistence.EntityManager;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.admin.repository.PolitiquePubliqueRepository;
import ma.gov.micepp.ims.audit.repository.AuditLogRepository;
import ma.gov.micepp.ims.audit.service.AuditService;
import ma.gov.micepp.ims.common.exception.ConflictException;
import ma.gov.micepp.ims.common.exception.ForbiddenException;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.common.security.RbacService;
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.domain.constants.ObsIndicatorStatus;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.Role;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.service.NotificationDispatchService;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsCartographyNode;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyIndicatorProfile;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyInterdependenceEntry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyRiskEntry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyStakeholderEntry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPortalNewsItem;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPortalPageContent;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsReferenceYear;
import ma.gov.micepp.ims.observatoire.repository.ObsCartographyNodeRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsDomainRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsMinistryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyIndicatorProfileRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyInterdependenceEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRiskEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyStakeholderEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPortalNewsItemRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPortalPageContentRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsReferenceYearRepository;
import ma.gov.micepp.ims.observatoire.service.ObsAffiliationService;
import ma.gov.micepp.ims.observatoire.service.ObsIndicateurWorkflowService;
import ma.gov.micepp.ims.observatoire.service.ObsObservatoireAdminService;
import ma.gov.micepp.ims.observatoire.service.ObsObservatoirePublicService;
import ma.gov.micepp.ims.observatoire.service.ObsPolicyContentService;
import ma.gov.micepp.ims.observatoire.service.ObsStorageService;
import ma.gov.micepp.ims.observatoire.support.ObsAuditMeta;
import ma.gov.micepp.ims.observatoire.support.ObsDomainReplicaSync;
import ma.gov.micepp.ims.observatoire.support.ObsPortalPages;
import ma.gov.micepp.ims.observatoire.support.ObsTextUtils;
import ma.gov.micepp.ims.role.repository.RoleRepository;
import ma.gov.micepp.ims.user.repository.UserRepository;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ObsObservatoireAdminServiceImpl implements ObsObservatoireAdminService {

    private static final String DEMO_PASSWORD_HASH = "$2b$12$.lO3naIaObtIHDJABuhBIO1UR3yyRy0Cx1hdqfjxFpm0TLkC/9DMC";

    private final EntityManager entityManager;
    private final RbacService rbacService;
    private final AuditService auditService;
    private final ObsDomainRepository domainRepository;
    private final ObsMinistryRepository ministryRepository;
    private final ObsPolicyRepository policyRepository;
    private final ObsReferenceYearRepository referenceYearRepository;
    private final ObsPortalNewsItemRepository newsRepository;
    private final ObsPortalPageContentRepository pageContentRepository;
    private final ObsCartographyNodeRepository cartographyNodeRepository;
    private final ObsPolicyInterdependenceEntryRepository interdependenceRepository;
    private final ObsPolicyStakeholderEntryRepository stakeholderRepository;
    private final ObsPolicyRiskEntryRepository riskRepository;
    private final ObsPolicyIndicatorProfileRepository indicatorProfileRepository;
    private final PolitiquePubliqueRepository politiquePubliqueRepository;
    private final DepartmentRepository departmentRepository;
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final ObsAffiliationService affiliationService;
    private final ObsIndicateurWorkflowService workflowService;
    private final ObsObservatoirePublicService publicService;
    private final ObsStorageService storageService;
    private final NotificationDispatchService notificationDispatchService;
    private final PasswordEncoder passwordEncoder;
    private final ObsDomainReplicaSync obsDomainReplicaSync;
    private final ObsPolicyContentService policyContentService;

    public ObsObservatoireAdminServiceImpl(
            EntityManager entityManager,
            RbacService rbacService,
            AuditService auditService,
            ObsDomainRepository domainRepository,
            ObsMinistryRepository ministryRepository,
            ObsPolicyRepository policyRepository,
            ObsReferenceYearRepository referenceYearRepository,
            ObsPortalNewsItemRepository newsRepository,
            ObsPortalPageContentRepository pageContentRepository,
            ObsCartographyNodeRepository cartographyNodeRepository,
            ObsPolicyInterdependenceEntryRepository interdependenceRepository,
            ObsPolicyStakeholderEntryRepository stakeholderRepository,
            ObsPolicyRiskEntryRepository riskRepository,
            ObsPolicyIndicatorProfileRepository indicatorProfileRepository,
            PolitiquePubliqueRepository politiquePubliqueRepository,
            DepartmentRepository departmentRepository,
            RoleRepository roleRepository,
            UserRepository userRepository,
            AuditLogRepository auditLogRepository,
            ObsAffiliationService affiliationService,
            ObsIndicateurWorkflowService workflowService,
            ObsObservatoirePublicService publicService,
            ObsStorageService storageService,
            NotificationDispatchService notificationDispatchService,
            PasswordEncoder passwordEncoder,
            ObsDomainReplicaSync obsDomainReplicaSync,
            ObsPolicyContentService policyContentService) {
        this.entityManager = entityManager;
        this.rbacService = rbacService;
        this.auditService = auditService;
        this.domainRepository = domainRepository;
        this.ministryRepository = ministryRepository;
        this.policyRepository = policyRepository;
        this.referenceYearRepository = referenceYearRepository;
        this.newsRepository = newsRepository;
        this.pageContentRepository = pageContentRepository;
        this.cartographyNodeRepository = cartographyNodeRepository;
        this.interdependenceRepository = interdependenceRepository;
        this.stakeholderRepository = stakeholderRepository;
        this.riskRepository = riskRepository;
        this.indicatorProfileRepository = indicatorProfileRepository;
        this.politiquePubliqueRepository = politiquePubliqueRepository;
        this.departmentRepository = departmentRepository;
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
        this.affiliationService = affiliationService;
        this.workflowService = workflowService;
        this.publicService = publicService;
        this.storageService = storageService;
        this.notificationDispatchService = notificationDispatchService;
        this.passwordEncoder = passwordEncoder;
        this.obsDomainReplicaSync = obsDomainReplicaSync;
        this.policyContentService = policyContentService;
    }

    @Override
    @Transactional
    public Map<String, Object> seedPlatformDemo(User actor) {
        entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 0").executeUpdate();
        for (String table : List.of(
                "checklist_adoption_submissions", "formalisation_submissions", "evaluation_notes",
                "validation_cadrage", "risques", "parties_prenantes", "interdependances", "problematiques",
                "politiques_publiques", "obs_policy_interdependence_entries", "obs_policy_risk_entries",
                "obs_policy_stakeholder_entries", "obs_cartography_nodes", "obs_policies", "obs_domains",
                "obs_ministries", "obs_portal_news_items", "obs_reference_years", "users", "departments")) {
            try {
                entityManager.createNativeQuery("DELETE FROM " + table).executeUpdate();
            } catch (Exception ignored) {
            }
        }
        entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 1").executeUpdate();
        for (Role role : roleRepository.findAll()) {
            if (role.getDescription() == null || role.getDescription().isBlank()) {
                role.setDescription("Rôle " + role.getName());
            }
        }
        Department micepp = new Department();
        micepp.setName("Ministère de l'Investissement, de la Convergence et de l'Evaluation des Politiques Publiques");
        micepp.setAbbr("MICEPP");
        micepp.setArchived(false);
        departmentRepository.save(micepp);
        Map<String, Integer> roles = new HashMap<>();
        for (Role r : roleRepository.findAll()) roles.put(r.getName(), r.getId());
        createSeedUser("admin", "admin@micepp.gov.ma", "ADMIN", micepp.getId(), roles);
        createSeedUser("creator", "creator@micepp.gov.ma", "CREATOR", micepp.getId(), roles);
        createSeedUser("validator", "validator@micepp.gov.ma", "VALIDATOR", micepp.getId(), roles);
        auditService.writeAuditLog(actor.getId(), "create", "obs_seed_pne", "pne", Map.of("scope", "platform"));
        return Map.of(
                "ok", true,
                "message", "Base réinitialisée : rôles, département MICEPP et comptes admin/creator/validator (Flyway).",
                "users", List.of("admin", "creator", "validator"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listAdminDomains(User actor) {
        Specification<ObsDomain> spec = rbacService.obsDomainListScope(actor);
        return domainRepository.findAll(spec).stream()
                .sorted(Comparator.comparing(ObsDomain::getLabel))
                .map(d -> domainRow(d, actor))
                .toList();
    }

    @Override
    @Transactional
    public Map<String, Object> createDomain(User actor, Map<String, Object> data) {
        if (!rbacService.canCreateObsDomain(actor)) throw new ForbiddenException("Accès refusé");
        String label = ObsTextUtils.strip(String.valueOf(data.getOrDefault("label", "")));
        if (label.isEmpty()) throw new ValidationException("Libellé requis");
        ObsDomain d = new ObsDomain();
        d.setLabel(label);
        d.setSlug(ObsTextUtils.strip(String.valueOf(data.getOrDefault("slug", ObsTextUtils.slugify(label)))));
        d.setIconKey(ObsTextUtils.strip(String.valueOf(data.getOrDefault("icon_key", "folder"))));
        d.setIntroShort((String) data.get("intro_short"));
        d.setDepartment(departmentRepository.getReferenceById(actor.getDepartmentId()));
        domainRepository.save(d);
        domainRepository.flush();
        obsDomainReplicaSync.upsert(d);
        auditService.writeAuditLog(actor.getId(), "create", "obs_domain", String.valueOf(d.getId()), ObsAuditMeta.of("slug", d.getSlug()));
        return domainRow(d, actor);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getDomain(User actor, Integer domainId) {
        ObsDomain d = domainRepository.findById(domainId).orElseThrow(() -> new NotFoundException("Introuvable"));
        if (!rbacService.canWriteObsDomain(actor, d)) throw new ForbiddenException("Accès refusé");
        return domainRow(d, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> updateDomain(User actor, Integer domainId, Map<String, Object> data) {
        ObsDomain d = domainRepository.findById(domainId).orElseThrow(() -> new NotFoundException("Introuvable"));
        if (!rbacService.canWriteObsDomain(actor, d)) throw new ForbiddenException("Accès refusé");
        if (data.containsKey("label")) d.setLabel(ObsTextUtils.strip(String.valueOf(data.get("label"))));
        if (data.containsKey("icon_key")) d.setIconKey(ObsTextUtils.strip(String.valueOf(data.get("icon_key"))));
        if (data.containsKey("intro_short")) d.setIntroShort((String) data.get("intro_short"));
        domainRepository.save(d);
        domainRepository.flush();
        obsDomainReplicaSync.upsert(d);
        auditService.writeAuditLog(actor.getId(), "update", "obs_domain", String.valueOf(d.getId()), ObsAuditMeta.of("slug", d.getSlug()));
        return domainRow(d, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> deleteDomain(User actor, Integer domainId) {
        ObsDomain d = domainRepository.findById(domainId).orElseThrow(() -> new NotFoundException("Introuvable"));
        if (!rbacService.canDeleteObsDomain(actor, d)) throw new ForbiddenException("Accès refusé");
        domainRepository.delete(d);
        obsDomainReplicaSync.delete(domainId);
        auditService.writeAuditLog(actor.getId(), "delete", "obs_domain", String.valueOf(domainId), ObsAuditMeta.of("slug", d.getSlug()));
        return Map.of("ok", true);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listMinistries() {
        return departmentRepository.findByArchivedFalseOrderByNameAsc().stream()
                .map(ma.gov.micepp.ims.observatoire.support.ObsDepartmentPortal::asMinistryRow)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> ministryForActor(User actor) {
        Department dept = actor.getDepartment();
        if (dept == null && actor.getDepartmentId() != null) {
            dept = departmentRepository.findById(actor.getDepartmentId()).orElse(null);
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("department_id", actor.getDepartmentId());
        out.put(
                "ministry",
                dept == null ? null : ma.gov.micepp.ims.observatoire.support.ObsDepartmentPortal.asMinistryRow(dept));
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listPolicies(User actor, Integer domainId, Integer ministryId) {
        Specification<ObsPolicy> spec = rbacService.obsIndicatorListScope(actor);
        List<ObsPolicy> rows = policyRepository.findAll(spec);
        if (domainId != null) {
            rows = rows.stream().filter(p -> policyLinkedToDomain(p, domainId)).toList();
        }
        if (ministryId != null) {
            rows = rows.stream().filter(p -> ministryId.equals(p.getDepartmentId())).toList();
        }
        return rows.stream().sorted(Comparator.comparing(ObsPolicy::getTitle)).map(p -> policyListRow(p, actor)).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getPolicy(User actor, Integer policyId, Integer regionalYearId) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        return policyAdminDetail(p, actor);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> previewPolicy(User actor, Integer policyId, Integer year) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        Map<String, Object> bundle = publicService.assemblePreviewBundle(p, year);
        bundle.put("permissions", policyPermissions(p, actor));
        bundle.put("available_years", policyContentService.collectUsedYears(p));
        return bundle;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> policyHistory(User actor, Integer policyId) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        var logs = auditLogRepository.findByEntityTypeAndEntityIdOrderByTimestampDesc("obs_policy", String.valueOf(policyId));
        List<Map<String, Object>> items = new ArrayList<>();
        for (var log : logs) {
            if ("submitted".equals(log.getAction())) continue;
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", log.getId());
            row.put("action", log.getAction());
            row.put("action_label", obsActionLabelFr(log.getAction()));
            String at = log.getTimestamp() != null ? log.getTimestamp().toString() : null;
            row.put("at", at);
            row.put("created_at", at);
            User actorUser = log.getUser();
            if (actorUser == null && log.getUserId() != null) {
                actorUser = userRepository.findById(log.getUserId()).orElse(null);
            }
            row.put("actor_user_id", log.getUserId());
            row.put(
                    "actor_full_name",
                    actorUser != null && ObsTextUtils.hasText(actorUser.getFullName())
                            ? actorUser.getFullName()
                            : null);
            row.put(
                    "actor_username",
                    actorUser != null ? actorUser.getUsername() : null);
            Map<String, Object> meta = log.getMeta() == null ? Map.of() : log.getMeta();
            row.put("meta", meta);
            Object reason = meta.get("reason");
            Object detailsAction = meta.get("action");
            Object changes = meta.get("changes");
            if (changes instanceof List<?> changeList && !changeList.isEmpty()) {
                row.put("changes", changes);
            }
            if (reason != null && ObsTextUtils.hasText(String.valueOf(reason))) {
                row.put("details", "Motif : " + reason);
            } else if (changes instanceof List<?> changeList && !changeList.isEmpty()) {
                row.put("details", changeList.size() + " champ(s) modifié(s)");
            } else if ("content".equals(String.valueOf(detailsAction))) {
                row.put("details", "Mise à jour du contenu de l'indicateur");
            }
            items.add(row);
        }
        return Map.of("items", items);
    }

    private static String obsActionLabelFr(String action) {
        if (action == null) return "";
        return switch (action) {
            case "create" -> "Création";
            case "update" -> "Modification";
            case "delete" -> "Suppression";
            case "submitted" -> "Soumission pour validation";
            case "accepted" -> "Validation acceptée";
            case "rejected" -> "Validation refusée";
            case "published" -> "Publication sur le portail";
            case "unpublished" -> "Retrait de publication";
            default -> action;
        };
    }

    @Override
    @Transactional
    public Map<String, Object> createPolicy(User actor, Map<String, Object> data) {
        ObsPolicy p = new ObsPolicy();
        workflowService.applyOwnershipOnCreate(p, actor, data);
        List<Integer> mIds = workflowService.resolveMinistryIdsForActor(actor, null);
        PolitiquePublique pol = p.getPolitiquePublique();
        List<Integer> dIds = pol != null && pol.getDomainId() != null ? List.of(pol.getDomainId()) : List.of();
        affiliationService.validateAffiliationIds(dIds, mIds);
        policyRepository.save(p);
        affiliationService.syncPolicyAffiliations(p, dIds, mIds);
        entityManager.flush();
        ObsPolicyIndicatorProfile profile = new ObsPolicyIndicatorProfile();
        profile.setPolicy(p);
        indicatorProfileRepository.save(profile);
        auditService.writeAuditLog(actor.getId(), "create", "obs_policy", String.valueOf(p.getId()), workflowService.workflowMeta(p));
        return policyAdminDetail(p, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> savePolicyContent(User actor, Integer policyId, Map<String, Object> data) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.assertCanWrite(p, actor);
        Map<String, String> before = policyContentService.contentFlatSnapshot(p);
        if (data.containsKey("policy_context_plain")) p.setPolicyContextPlain((String) data.get("policy_context_plain"));
        if (data.containsKey("strategic_horizon")) {
            String raw = ObsTextUtils.strip(String.valueOf(data.get("strategic_horizon")));
            p.setStrategicHorizon(raw.isEmpty() ? null : raw);
        }
        if (data.containsKey("display_profile")) p.setDisplayProfile(String.valueOf(data.get("display_profile")));
        if (data.containsKey("title") && ObsTextUtils.hasText(String.valueOf(data.get("title")))) {
            p.setTitle(String.valueOf(data.get("title")).strip());
        }
        List<Integer> mIds = workflowService.resolveMinistryIdsForActor(actor, null);
        affiliationService.syncPolicyAffiliations(p, null, mIds);
        workflowService.onContentSaved(p, actor, data);
        policyContentService.replaceContent(p, data);
        policyRepository.save(p);
        entityManager.flush();
        entityManager.clear();

        ObsPolicy fresh = policyRepository.findById(policyId).orElseThrow();
        Map<String, String> after = policyContentService.contentFlatSnapshot(fresh);
        List<Map<String, String>> changes =
                policyContentService.diffContentSnapshotsForSave(before, after, data);
        // Première saisie après création = partie de « Création », pas une Modification.
        boolean initialFill = policyContentService.isBlankContentSnapshot(before);
        if (!initialFill && !changes.isEmpty()) {
            Map<String, Object> meta = new LinkedHashMap<>();
            meta.put("action", "content");
            meta.put("changes", changes);
            auditService.writeAuditLog(actor.getId(), "update", "obs_policy", String.valueOf(fresh.getId()), meta);
        }
        return policyAdminDetail(fresh, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> uploadPolicyDocument(User actor, Integer policyId, MultipartFile file) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.assertCanUploadDocument(p, actor);
        Map<String, Object> meta = storageService.savePolicyPdf(policyId, file);
        auditService.writeAuditLog(actor.getId(), "create", "obs_policy_document_file", String.valueOf(policyId), meta);
        return meta;
    }

    @Override
    @Transactional
    public Map<String, Object> acknowledgeRejection(User actor, Integer policyId) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        if (!ObsIndicatorStatus.REJECTED.equals(p.getWorkflowStatus())) return Map.of("ok", true, "resolved", false);
        notificationDispatchService.resolvePendingNotificationsForRecipient(
                notificationDispatchService.entityTypeObsIndicateur(), p.getId(), actor.getId(), actor.getId());
        return Map.of("ok", true, "resolved", true);
    }

    @Override
    @Transactional
    public Map<String, Object> submitPolicy(User actor, Integer policyId) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.submitForReview(p, actor);
        policyRepository.save(p);
        auditService.writeAuditLog(
                actor.getId(),
                "submitted",
                "obs_policy",
                String.valueOf(p.getId()),
                workflowService.workflowMeta(p));
        return policyAdminDetail(p, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> decidePolicy(User actor, Integer policyId, Map<String, Object> data) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.decide(p, actor, String.valueOf(data.getOrDefault("status", "")), (String) data.get("rejection_reason"));
        String status = String.valueOf(data.getOrDefault("status", "")).toLowerCase();
        String auditAction = "rejected".equals(status) ? "rejected" : "accepted";
        Map<String, Object> meta = new LinkedHashMap<>(workflowService.workflowMeta(p));
        if ("rejected".equals(auditAction) && data.get("rejection_reason") != null) {
            meta.put("reason", String.valueOf(data.get("rejection_reason")));
        }
        auditService.writeAuditLog(actor.getId(), auditAction, "obs_policy", String.valueOf(p.getId()), meta);
        policyRepository.save(p);
        return policyAdminDetail(p, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> publishPolicy(User actor, Integer policyId, Map<String, Object> data) {
        ObsPolicy p = policyRepository.findById(policyId).orElseThrow(() -> new NotFoundException("Introuvable"));
        boolean publish = parsePublishFlag(data);
        workflowService.publish(p, actor, publish);
        policyRepository.saveAndFlush(p);
        ObsPolicy fresh = policyRepository.findById(policyId).orElse(p);
        auditService.writeAuditLog(
                actor.getId(),
                publish ? "published" : "unpublished",
                "obs_policy",
                String.valueOf(fresh.getId()),
                workflowService.workflowMeta(fresh));
        return policyAdminDetail(fresh, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> patchPolicy(User actor, Integer policyId, Map<String, Object> data) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.assertCanWrite(p, actor);
        return policyListRow(p, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> deletePolicy(User actor, Integer policyId) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.assertCanDelete(p, actor);
        Map<String, Object> meta = new LinkedHashMap<>(workflowService.workflowMeta(p));
        meta.put("title", p.getTitle());
        auditService.writeAuditLog(actor.getId(), "delete", "obs_policy", String.valueOf(policyId), meta);
        deletePolicyDependents(policyId);
        entityManager.flush();
        entityManager.clear();
        policyRepository.deleteById(policyId);
        return Map.of("ok", true);
    }

    /** Delete child rows in FK-safe order so Hibernate does not flush orphaned associations. */
    private void deletePolicyDependents(Integer policyId) {
        // Nested chart / indicator / KPI / region snapshot points first
        entityManager.createNativeQuery("""
                DELETE p FROM obs_policy_chart_points p
                INNER JOIN obs_policy_charts c ON c.id = p.chart_id
                WHERE c.policy_id = :pid
                """).setParameter("pid", policyId).executeUpdate();
        entityManager.createNativeQuery("""
                DELETE p FROM obs_policy_indicator_points p
                INNER JOIN obs_policy_indicators i ON i.id = p.indicator_id
                WHERE i.policy_id = :pid
                """).setParameter("pid", policyId).executeUpdate();
        entityManager.createNativeQuery("""
                DELETE v FROM obs_policy_kpi_year_values v
                INNER JOIN obs_policy_kpis k ON k.id = v.kpi_id
                WHERE k.policy_id = :pid
                """).setParameter("pid", policyId).executeUpdate();
        entityManager.createNativeQuery("""
                DELETE rp FROM obs_policy_region_chart_points rp
                INNER JOIN obs_policy_region_charts rc ON rc.id = rp.chart_id
                INNER JOIN obs_policy_region_snapshots rs ON rs.id = rc.snapshot_id
                WHERE rs.policy_id = :pid
                """).setParameter("pid", policyId).executeUpdate();
        entityManager.createNativeQuery("""
                DELETE rc FROM obs_policy_region_charts rc
                INNER JOIN obs_policy_region_snapshots rs ON rs.id = rc.snapshot_id
                WHERE rs.policy_id = :pid
                """).setParameter("pid", policyId).executeUpdate();

        String[] directTables = {
            "obs_policy_charts",
            "obs_policy_indicators",
            "obs_policy_kpis",
            "obs_policy_documents",
            "obs_policy_rich_texts",
            "obs_policy_analysis_tiles",
            "obs_policy_regional_values",
            "obs_policy_region_links",
            "obs_policy_region_snapshots",
            "obs_policy_domain_links",
            "obs_policy_ministry_links",
            "obs_policy_indicator_profiles",
            "obs_policy_interdependence_entries",
            "obs_policy_stakeholder_entries",
            "obs_policy_risk_entries"
        };
        for (String table : directTables) {
            String fk = table.contains("interdependence") || table.contains("stakeholder") || table.contains("risk")
                    ? "obs_policy_id"
                    : "policy_id";
            entityManager.createNativeQuery("DELETE FROM " + table + " WHERE " + fk + " = :pid")
                    .setParameter("pid", policyId)
                    .executeUpdate();
        }
        // Workflow notifications for this indicateur (best-effort; table may be local replica)
        try {
            entityManager.createNativeQuery(
                            "DELETE FROM notifications WHERE entity_type = 'obs:indicateur' AND entity_id = :pid")
                    .setParameter("pid", policyId)
                    .executeUpdate();
        } catch (Exception ignored) {
            // notifications may live only in notification-db
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> listAvailablePolitiques(User actor, Integer excludePolicyId) {
        Integer keepPolitiqueId = null;
        if (excludePolicyId != null) {
            keepPolitiqueId = policyRepository.findById(excludePolicyId)
                    .map(ObsPolicy::getPolitiquePubliqueId)
                    .orElse(null);
        }
        final Integer keepId = keepPolitiqueId;
        List<Integer> linked = policyRepository.findAll().stream()
                .map(ObsPolicy::getPolitiquePubliqueId)
                .filter(id -> id != null)
                .filter(id -> keepId == null || !id.equals(keepId))
                .toList();
        Specification<PolitiquePublique> spec = rbacService.politiqueListScope(actor);
        List<PolitiquePublique> rows = politiquePubliqueRepository.findAll(spec).stream()
                .filter(p -> p.getDeletedAt() == null)
                .filter(p -> !linked.contains(p.getId()))
                .sorted(Comparator.comparing(PolitiquePublique::getUpdatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
        List<Map<String, Object>> items = rows.stream().map(this::availablePolitiqueItem).toList();
        return Map.of("items", items);
    }

    private Map<String, Object> availablePolitiqueItem(PolitiquePublique p) {
        Map<String, Object> pm = p.getPolicyMeta() == null ? Map.of() : p.getPolicyMeta();
        ObsDomain dom = p.getDomain();
        Department dept = p.getDepartment();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", p.getId());
        out.put("title", workflowService.politiqueDisplayTitle(p));
        out.put("domain_id", p.getDomainId());
        out.put("domain_label", dom != null ? dom.getLabel() : pm.get("domainePolitique"));
        out.put("department_id", p.getDepartmentId());
        out.put("department", dept != null ? dept.getName() : null);
        out.put("department_abbr", dept != null ? dept.getAbbr() : null);
        out.put("policyMeta", pm);
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listAdminReferenceYears() {
        return referenceYearRepository.findAllByOrderByYearDesc().stream()
                .map(r -> Map.<String, Object>of("id", r.getId(), "year", r.getYear(), "is_default", r.getIsDefault())).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getReferenceYear(Integer yearId) {
        ObsReferenceYear r = referenceYearRepository.findById(yearId).orElseThrow(() -> new NotFoundException("Introuvable"));
        return Map.of("id", r.getId(), "year", r.getYear(), "is_default", r.getIsDefault());
    }

    @Override
    @Transactional
    public Map<String, Object> createReferenceYear(User actor, Map<String, Object> data) {
        int year = Integer.parseInt(String.valueOf(data.get("year")));
        ObsReferenceYear row = new ObsReferenceYear();
        row.setYear(year);
        row.setIsDefault(Boolean.TRUE.equals(data.get("is_default")));
        if (Boolean.TRUE.equals(row.getIsDefault())) {
            referenceYearRepository.findAll().forEach(y -> y.setIsDefault(false));
        }
        referenceYearRepository.save(row);
        auditObs(actor, "create", "obs_reference_year", row.getId(), ObsAuditMeta.of("year", row.getYear()));
        return Map.of("id", row.getId(), "year", row.getYear(), "is_default", row.getIsDefault());
    }

    @Override
    @Transactional
    public Map<String, Object> updateReferenceYear(User actor, Integer yearId, Map<String, Object> data) {
        ObsReferenceYear row = referenceYearRepository.findById(yearId).orElseThrow(() -> new NotFoundException("Introuvable"));
        if (data.containsKey("is_default") && Boolean.TRUE.equals(data.get("is_default"))) {
            referenceYearRepository.findAll().forEach(y -> y.setIsDefault(false));
            row.setIsDefault(true);
        }
        referenceYearRepository.save(row);
        auditObs(actor, "update", "obs_reference_year", row.getId(), ObsAuditMeta.of("year", row.getYear(), "is_default", row.getIsDefault()));
        return Map.of("id", row.getId(), "year", row.getYear(), "is_default", row.getIsDefault());
    }

    @Override
    @Transactional
    public Map<String, Object> deleteReferenceYear(User actor, Integer yearId) {
        if (!referenceYearRepository.existsById(yearId)) throw new NotFoundException("Introuvable");
        referenceYearRepository.deleteById(yearId);
        auditObs(actor, "delete", "obs_reference_year", yearId, Map.of());
        return Map.of("ok", true);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listPortalNewsAdmin() {
        return newsRepository.findAllByOrderByPublishedOnDesc().stream().map(this::newsAdminRow).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getPortalNewsAdmin(Integer itemId) {
        return newsAdminRow(newsRepository.findById(itemId).orElseThrow(() -> new NotFoundException("Introuvable")));
    }

    @Override
    @Transactional
    public Map<String, Object> createPortalNews(User actor, Map<String, String> fields, MultipartFile image, MultipartFile document) {
        String title = ObsTextUtils.strip(fields.get("title"));
        if (!ObsTextUtils.hasText(title)) {
            throw new ValidationException("Le titre est obligatoire.");
        }
        String publishedOn = fields.get("published_on");
        if (!ObsTextUtils.hasText(publishedOn)) {
            throw new ValidationException("La date de publication est obligatoire.");
        }
        if (image == null || image.isEmpty()) {
            throw new ValidationException("L'image de couverture est obligatoire.");
        }
        ObsPortalNewsItem item = new ObsPortalNewsItem();
        item.setTitle(title);
        item.setPublishedOn(LocalDate.parse(publishedOn));
        item.setResourceType(fields.getOrDefault("resource_type", "link"));
        item.setExternalUrl(fields.get("external_url"));
        item.setImagePath("pending");
        newsRepository.saveAndFlush(item);
        Map<String, Object> savedImage = storageService.savePortalNewsImage(item.getId(), image);
        item.setImagePath(String.valueOf(savedImage.get("path")));
        item.setImageFileName(String.valueOf(savedImage.get("file_name")));
        if (document != null && !document.isEmpty()) {
            Map<String, Object> saved = storageService.savePortalNewsDocument(item.getId(), document);
            item.setDocumentPath(String.valueOf(saved.get("path")));
            item.setDocumentFileName(String.valueOf(saved.get("file_name")));
        }
        newsRepository.save(item);
        auditObs(actor, "create", "obs_portal_news", item.getId(), ObsAuditMeta.of("title", item.getTitle()));
        return newsAdminRow(item);
    }

    @Override
    @Transactional
    public Map<String, Object> updatePortalNews(User actor, Integer itemId, Map<String, String> fields, MultipartFile image, MultipartFile document, boolean clearDocument) {
        ObsPortalNewsItem item = newsRepository.findById(itemId).orElseThrow(() -> new NotFoundException("Introuvable"));
        if (fields.containsKey("title")) item.setTitle(ObsTextUtils.strip(fields.get("title")));
        if (fields.containsKey("published_on")) item.setPublishedOn(LocalDate.parse(fields.get("published_on")));
        if (fields.containsKey("resource_type")) item.setResourceType(fields.get("resource_type"));
        if (fields.containsKey("external_url")) item.setExternalUrl(fields.get("external_url"));
        if (clearDocument) {
            storageService.deleteStoredFile(item.getDocumentPath());
            item.setDocumentPath(null);
            item.setDocumentFileName(null);
        }
        if (image != null && !image.isEmpty()) {
            String previous = item.getImagePath();
            Map<String, Object> saved = storageService.savePortalNewsImage(item.getId(), image);
            item.setImagePath(String.valueOf(saved.get("path")));
            item.setImageFileName(String.valueOf(saved.get("file_name")));
            if (previous != null && !previous.equals(item.getImagePath()) && !"pending".equals(previous)) {
                storageService.deleteStoredFile(previous);
            }
        }
        if (document != null && !document.isEmpty()) {
            String previous = item.getDocumentPath();
            Map<String, Object> saved = storageService.savePortalNewsDocument(item.getId(), document);
            item.setDocumentPath(String.valueOf(saved.get("path")));
            item.setDocumentFileName(String.valueOf(saved.get("file_name")));
            if (previous != null && !previous.equals(item.getDocumentPath())) {
                storageService.deleteStoredFile(previous);
            }
        }
        item.setUpdatedAt(java.time.Instant.now());
        newsRepository.save(item);
        auditObs(actor, "update", "obs_portal_news", item.getId(), ObsAuditMeta.of("title", item.getTitle()));
        return newsAdminRow(item);
    }

    @Override
    @Transactional
    public Map<String, Object> deletePortalNews(User actor, Integer itemId) {
        ObsPortalNewsItem item = newsRepository.findById(itemId).orElseThrow(() -> new NotFoundException("Introuvable"));
        newsRepository.delete(item);
        auditObs(actor, "delete", "obs_portal_news", itemId, ObsAuditMeta.of("title", item.getTitle()));
        return Map.of("ok", true);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> adminPageContentCatalog() {
        List<Map<String, Object>> out = new ArrayList<>();
        for (String key : ObsPortalPages.KEYS) {
            out.add(Map.of("page_key", key, "label", ObsPortalPages.LABELS.get(key)));
        }
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> adminPageContentGet(String pageKey) {
        if (!ObsPortalPages.isValid(pageKey)) throw new NotFoundException("Page introuvable");
        ObsPortalPageContent row = pageContentRepository.findByPageKey(pageKey).orElse(null);
        // LinkedHashMap: Map.of rejects null values (updated_at when page never saved).
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("page_key", pageKey);
        out.put("label", ObsPortalPages.LABELS.get(pageKey));
        out.put("content", publicService.getPageContent(pageKey));
        out.put("updated_at", row != null && row.getUpdatedAt() != null ? row.getUpdatedAt().toString() : null);
        return out;
    }

    @Override
    @Transactional
    public Map<String, Object> adminPageContentPut(User actor, String pageKey, Map<String, Object> payload) {
        if (!ObsPortalPages.isValid(pageKey)) throw new NotFoundException("Page introuvable");
        @SuppressWarnings("unchecked")
        Map<String, Object> content = payload.containsKey("content") && payload.get("content") instanceof Map
                ? new LinkedHashMap<>((Map<String, Object>) payload.get("content"))
                : new LinkedHashMap<>(payload);
        preservePortalAssets(publicService.getPageContent(pageKey), content);
        ObsPortalPageContent row = pageContentRepository.findByPageKey(pageKey).orElseGet(() -> {
            ObsPortalPageContent n = new ObsPortalPageContent();
            n.setPageKey(pageKey);
            return n;
        });
        row.setContentJson(new LinkedHashMap<>(content));
        row.setUpdatedAt(Instant.now());
        pageContentRepository.saveAndFlush(row);
        auditObs(
                actor,
                "update",
                "obs_portal_page_content",
                pageKey,
                ObsAuditMeta.of("page_key", pageKey, "label", ObsPortalPages.LABELS.get(pageKey)));
        return Map.of("page_key", pageKey, "content", new LinkedHashMap<>(content));
    }

    @Override
    @Transactional
    public Map<String, Object> adminPageContentUploadAsset(User actor, String pageKey, String assetKey, MultipartFile file) {
        Map<String, Object> saved = storageService.savePortalContentAsset(pageKey, assetKey, file);
        Map<String, Object> content = new LinkedHashMap<>(publicService.getPageContent(pageKey));
        applyPortalAsset(content, assetKey, String.valueOf(saved.get("path")), String.valueOf(saved.get("file_name")));
        Map<String, Object> result = adminPageContentPut(actor, pageKey, content);
        auditObs(
                actor,
                "create",
                "obs_portal_page_content_asset",
                pageKey,
                ObsAuditMeta.of("page_key", pageKey, "asset_key", assetKey));
        return result;
    }

    private static void applyPortalAsset(Map<String, Object> content, String assetKey, String path, String fileName) {
        if ("hero_background".equals(assetKey)) {
            Map<String, Object> hero = nestedMutable(content, "hero");
            hero.put("background_image", path);
            hero.put("background_file_name", fileName);
            content.put("hero", hero);
            content.remove("hero_background_path");
            return;
        }
        if ("elearning_background".equals(assetKey)) {
            Map<String, Object> elearning = nestedMutable(content, "elearning");
            elearning.put("background_image", path);
            elearning.put("background_file_name", fileName);
            content.put("elearning", elearning);
            content.remove("elearning_background_path");
            return;
        }
        content.put(assetKey + "_path", path);
        content.put(assetKey + "_file_name", fileName);
    }

    private static void preservePortalAssets(Map<String, Object> existing, Map<String, Object> incoming) {
        if (existing == null || existing.isEmpty() || incoming == null) return;
        preserveNestedAsset(existing, incoming, "hero", "background_image", "background_file_name");
        preserveNestedAsset(existing, incoming, "elearning", "background_image", "background_file_name");
        if (isBlank(incoming.get("logo_path")) && existing.get("logo_path") != null) {
            incoming.put("logo_path", existing.get("logo_path"));
            incoming.put("logo_file_name", existing.get("logo_file_name"));
        }
    }

    @SuppressWarnings("unchecked")
    private static void preserveNestedAsset(
            Map<String, Object> existing,
            Map<String, Object> incoming,
            String section,
            String pathKey,
            String fileKey) {
        Map<String, Object> existingSection = nestedMutable(existing, section);
        if (isBlank(existingSection.get(pathKey))) return;
        Map<String, Object> incomingSection = nestedMutable(incoming, section);
        if (!isBlank(incomingSection.get(pathKey))) return;
        incomingSection.put(pathKey, existingSection.get(pathKey));
        incomingSection.put(fileKey, existingSection.get(fileKey));
        incoming.put(section, incomingSection);
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> nestedMutable(Map<String, Object> parent, String key) {
        Object raw = parent.get(key);
        if (raw instanceof Map<?, ?> map) {
            return new LinkedHashMap<>((Map<String, Object>) map);
        }
        return new LinkedHashMap<>();
    }

    private static boolean isBlank(Object value) {
        return value == null || String.valueOf(value).isBlank() || "null".equals(String.valueOf(value));
    }

    // Matrix / cartography admin
    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listCartographyDomainsAdmin() {
        List<Integer> ids = cartographyNodeRepository.findDomainIdsWithRootNodes();
        List<Map<String, Object>> out = new ArrayList<>();
        for (Integer domainId : ids) {
            ObsDomain d = domainRepository.findById(domainId).orElse(null);
            if (d == null) continue;
            List<Map<String, Object>> nodes = cartographyAdminTree(domainId);
            if (nodes.isEmpty()) continue;
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("obs_domain_id", d.getId());
            row.put("id", d.getId());
            row.put("slug", d.getSlug());
            row.put("label", d.getLabel());
            row.put("already_used", true);
            out.add(row);
        }
        out.sort(Comparator.comparing(r -> String.valueOf(r.get("label"))));
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listCartographyAvailableDomains() {
        java.util.Set<Integer> used = new java.util.HashSet<>(cartographyNodeRepository.findDomainIdsWithRootNodes());
        return domainRepository.findAll().stream()
                .sorted(Comparator.comparing(ObsDomain::getLabel))
                .map(d -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", d.getId());
                    row.put("obs_domain_id", d.getId());
                    row.put("slug", d.getSlug());
                    row.put("label", d.getLabel());
                    row.put("already_used", used.contains(d.getId()) && !cartographyAdminTree(d.getId()).isEmpty());
                    return row;
                })
                .toList();
    }

    @Override
    @Transactional
    public Map<String, Object> createCartographyDomain(User actor, Map<String, Object> data) {
        Integer domainId = parsePositiveInt(data.get("obs_domain_id"));
        if (domainId == null) throw new ValidationException("Domaine d'action requis.");
        if (!cartographyAdminTree(domainId).isEmpty()) {
            throw new ConflictException("Ce domaine a déjà une cartographie.");
        }
        replaceCartographyTree(domainId, data.get("nodes"));
        auditObs(actor, "create", "obs_cartography", domainId, ObsAuditMeta.of("obs_domain_id", domainId));
        return getCartographyDomain(domainId);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getCartographyDomain(Integer domainId) {
        ObsDomain d = domainRepository.findById(domainId).orElseThrow(() -> new NotFoundException("Introuvable"));
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("obs_domain_id", d.getId());
        row.put("id", d.getId());
        row.put("slug", d.getSlug());
        row.put("label", d.getLabel());
        row.put("nodes", cartographyAdminTree(domainId));
        return row;
    }

    @Override
    @Transactional
    public Map<String, Object> updateCartographyDomain(User actor, Integer domainId, Map<String, Object> data) {
        if (!domainRepository.existsById(domainId)) throw new NotFoundException("Introuvable");
        replaceCartographyTree(domainId, data.get("nodes"));
        auditObs(actor, "update", "obs_cartography", domainId, ObsAuditMeta.of("obs_domain_id", domainId));
        return getCartographyDomain(domainId);
    }

    @Override
    @Transactional
    public Map<String, Object> deleteCartographyDomain(User actor, Integer domainId) {
        if (!domainRepository.existsById(domainId)) throw new NotFoundException("Introuvable");
        cartographyNodeRepository.detachParentsByDomainId(domainId);
        cartographyNodeRepository.deleteByObsDomainId(domainId);
        auditObs(actor, "delete", "obs_cartography", domainId, ObsAuditMeta.of("obs_domain_id", domainId));
        return Map.of("ok", true);
    }

    private List<Map<String, Object>> cartographyAdminTree(Integer domainId) {
        List<ObsCartographyNode> nodes = cartographyNodeRepository.findByObsDomainIdOrderByIdAsc(domainId);
        Map<Integer, List<ObsCartographyNode>> byParent = new HashMap<>();
        for (ObsCartographyNode n : nodes) {
            if (!cartographyLabelOk(n.getLabel())) continue;
            Integer key = n.getParentId() == null ? -1 : n.getParentId();
            byParent.computeIfAbsent(key, k -> new ArrayList<>()).add(n);
        }
        return cartographyAdminChildren(byParent, -1);
    }

    private List<Map<String, Object>> cartographyAdminChildren(Map<Integer, List<ObsCartographyNode>> byParent, int parentKey) {
        List<ObsCartographyNode> kids = new ArrayList<>(byParent.getOrDefault(parentKey, List.of()));
        kids.sort(Comparator.comparing(ObsCartographyNode::getId, Comparator.nullsLast(Integer::compareTo)));
        List<Map<String, Object>> out = new ArrayList<>();
        for (ObsCartographyNode n : kids) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("label", n.getLabel());
            m.put("description", n.getDescription());
            m.put("children", cartographyAdminChildren(byParent, n.getId()));
            out.add(m);
        }
        return out;
    }

    private void replaceCartographyTree(Integer domainId, Object rawNodes) {
        ObsDomain domain = domainRepository.findById(domainId).orElseThrow(() -> new NotFoundException("Introuvable"));
        cartographyNodeRepository.detachParentsByDomainId(domainId);
        cartographyNodeRepository.deleteByObsDomainId(domainId);
        persistCartographyNodes(domain, null, rawNodes instanceof List<?> list ? list : List.of());
    }

    private void persistCartographyNodes(ObsDomain domain, ObsCartographyNode parent, List<?> items) {
        for (Object item : items) {
            if (!(item instanceof Map<?, ?> map)) continue;
            String label = ObsTextUtils.strip(String.valueOf(map.get("label") == null ? "" : map.get("label")));
            if (!cartographyLabelOk(label)) continue;
            ObsCartographyNode node = new ObsCartographyNode();
            node.setObsDomain(domain);
            node.setParent(parent);
            node.setLabel(label);
            Object desc = map.get("description");
            node.setDescription(desc == null ? null : String.valueOf(desc));
            cartographyNodeRepository.save(node);
            Object children = map.get("children");
            persistCartographyNodes(domain, node, children instanceof List<?> list ? list : List.of());
        }
    }

    private static boolean cartographyLabelOk(String label) {
        String t = ObsTextUtils.strip(label);
        return ObsTextUtils.hasText(t) && !"null".equalsIgnoreCase(t);
    }

    private static Integer parsePositiveInt(Object raw) {
        if (raw == null) return null;
        try {
            int n = Integer.parseInt(String.valueOf(raw).trim());
            return n > 0 ? n : null;
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    @Override public List<Map<String, Object>> listInterdependencePoliciesAdmin() {
        return policyRepository.findAll().stream().filter(p -> !interdependenceRepository.findByObsPolicyIdOrderBySortOrderAsc(p.getId()).isEmpty())
                .map(p -> Map.<String, Object>of("id", p.getId(), "slug", p.getSlug(), "title", p.getTitle())).toList();
    }
    @Override public List<Map<String, Object>> listInterdependenceAvailablePolicies(Integer domainId) {
        return policyRepository.findAll().stream().map(p -> Map.<String, Object>of("id", p.getId(), "slug", p.getSlug(), "title", p.getTitle())).toList();
    }
    @Override @Transactional public Map<String, Object> createInterdependencePolicy(User actor, Map<String, Object> data) {
        ObsPolicyInterdependenceEntry e = new ObsPolicyInterdependenceEntry();
        e.setPolicy(policyRepository.getReferenceById(Integer.parseInt(String.valueOf(data.get("policy_id")))));
        e.setLabel(String.valueOf(data.get("label")));
        e.setDepartment(String.valueOf(data.get("department")));
        e.setLinkType(String.valueOf(data.get("linkType")));
        e.setDescription((String) data.get("description"));
        interdependenceRepository.save(e);
        auditObs(actor, "create", "obs_interdependence", e.getId(), ObsAuditMeta.of("policy_id", data.get("policy_id"), "label", e.getLabel()));
        return Map.of("id", e.getId());
    }
    @Override public Map<String, Object> getInterdependencePolicy(Integer policyId) { return Map.of("policy_id", policyId); }
    @Override @Transactional public Map<String, Object> updateInterdependencePolicy(User actor, Integer policyId, Map<String, Object> data) {
        auditObs(actor, "update", "obs_interdependence", policyId, data == null ? Map.of() : data);
        return getInterdependencePolicy(policyId);
    }
    @Override @Transactional public Map<String, Object> deleteInterdependencePolicy(User actor, Integer policyId) {
        auditObs(actor, "delete", "obs_interdependence", policyId, Map.of());
        return Map.of("ok", true);
    }

    @Override public List<Map<String, Object>> listStakeholderPoliciesAdmin() { return listInterdependencePoliciesAdmin(); }
    @Override public List<Map<String, Object>> listStakeholderAvailablePolicies(Integer domainId) { return listInterdependenceAvailablePolicies(domainId); }
    @Override @Transactional public Map<String, Object> createStakeholderPolicy(User actor, Map<String, Object> data) {
        ObsPolicyStakeholderEntry e = new ObsPolicyStakeholderEntry();
        e.setPolicy(policyRepository.getReferenceById(Integer.parseInt(String.valueOf(data.get("policy_id")))));
        e.setRingLevel(Integer.parseInt(String.valueOf(data.getOrDefault("ringLevel", 1))));
        e.setActorCode(String.valueOf(data.get("actorCode")));
        e.setDescription((String) data.get("description"));
        stakeholderRepository.save(e);
        auditObs(actor, "create", "obs_stakeholder", e.getId(), ObsAuditMeta.of("policy_id", data.get("policy_id")));
        return Map.of("id", e.getId());
    }
    @Override public Map<String, Object> getStakeholderPolicy(Integer policyId) { return Map.of("policy_id", policyId); }
    @Override @Transactional public Map<String, Object> updateStakeholderPolicy(User actor, Integer policyId, Map<String, Object> data) {
        auditObs(actor, "update", "obs_stakeholder", policyId, data == null ? Map.of() : data);
        return getStakeholderPolicy(policyId);
    }
    @Override @Transactional public Map<String, Object> deleteStakeholderPolicy(User actor, Integer policyId) {
        auditObs(actor, "delete", "obs_stakeholder", policyId, Map.of());
        return Map.of("ok", true);
    }

    @Override public List<Map<String, Object>> listRiskPoliciesAdmin() { return listInterdependencePoliciesAdmin(); }
    @Override public List<Map<String, Object>> listRiskAvailablePolicies(Integer domainId) { return listInterdependenceAvailablePolicies(domainId); }
    @Override @Transactional public Map<String, Object> createRiskPolicy(User actor, Map<String, Object> data) {
        ObsPolicyRiskEntry e = new ObsPolicyRiskEntry();
        e.setPolicy(policyRepository.getReferenceById(Integer.parseInt(String.valueOf(data.get("policy_id")))));
        e.setTitle(String.valueOf(data.get("title")));
        e.setImpact(Integer.parseInt(String.valueOf(data.getOrDefault("impact", 1))));
        e.setProbability(Integer.parseInt(String.valueOf(data.getOrDefault("probability", 1))));
        e.setDescription((String) data.get("description"));
        riskRepository.save(e);
        auditObs(actor, "create", "obs_risk", e.getId(), ObsAuditMeta.of("policy_id", data.get("policy_id"), "title", e.getTitle()));
        return Map.of("id", e.getId());
    }
    @Override public Map<String, Object> getRiskPolicy(Integer policyId) { return Map.of("policy_id", policyId); }
    @Override @Transactional public Map<String, Object> updateRiskPolicy(User actor, Integer policyId, Map<String, Object> data) {
        auditObs(actor, "update", "obs_risk", policyId, data == null ? Map.of() : data);
        return getRiskPolicy(policyId);
    }
    @Override @Transactional public Map<String, Object> deleteRiskPolicy(User actor, Integer policyId) {
        auditObs(actor, "delete", "obs_risk", policyId, Map.of());
        return Map.of("ok", true);
    }

    private void auditObs(User actor, String action, String entityType, Object entityId, Map<String, Object> extra) {
        auditService.writeAuditLog(
                actor != null ? actor.getId() : null,
                action,
                entityType,
                String.valueOf(entityId),
                extra == null ? Map.of() : extra);
    }

    private void createSeedUser(String username, String email, String roleName, Integer deptId, Map<String, Integer> roles) {
        User u = new User();
        u.setUsername(username);
        u.setEmail(email);
        u.setPasswordHash(DEMO_PASSWORD_HASH);
        u.setActive(true);
        u.setTokenVersion(0);
        u.setRole(roleRepository.getReferenceById(roles.get(roleName)));
        u.setDepartment(departmentRepository.getReferenceById(deptId));
        userRepository.save(u);
    }

    private Map<String, Object> domainRow(ObsDomain d, User actor) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", d.getId());
        row.put("slug", d.getSlug());
        row.put("label", d.getLabel());
        row.put("icon_key", d.getIconKey());
        row.put("intro_short", d.getIntroShort());
        row.put("department_id", d.getDepartmentId());
        if (d.getDepartment() != null) {
            row.put("department", d.getDepartment().getName());
            row.put("department_abbr", d.getDepartment().getAbbr());
        }
        row.put("created_at", d.getCreatedAt() != null ? d.getCreatedAt().toString() : null);
        row.put("usage", Map.of("total", 0));
        row.put("permissions", Map.of(
                "can_write", rbacService.canWriteObsDomain(actor, d),
                "can_delete", rbacService.canDeleteObsDomain(actor, d)));
        return row;
    }

    private Map<String, Object> policyListRow(ObsPolicy p, User actor) {
        Map<String, Object> row = new LinkedHashMap<>(workflowService.workflowMeta(p));
        row.put("id", p.getId());
        row.put("slug", p.getSlug());
        row.put("title", p.getTitle());
        row.putAll(affiliationService.affiliationsPayload(p));
        row.put("display_profile", p.getDisplayProfile());
        row.put("permissions", policyPermissions(p, actor));
        row.put("usage", Map.of("total", 0));
        String workflowStatus = p.getWorkflowStatus() == null ? ObsIndicatorStatus.DRAFT : p.getWorkflowStatus();
        row.put("workflow_status", workflowStatus);
        row.put("status", workflowStatus);
        row.put("is_published", ObsIndicatorStatus.PUBLISHED.equals(workflowStatus));
        return row;
    }

    private Map<String, Object> policyAdminDetail(ObsPolicy p, User actor) {
        Map<String, Object> detail = new LinkedHashMap<>(policyListRow(p, actor));
        detail.put("policy_context_plain", p.getPolicyContextPlain());
        detail.put("strategic_horizon", p.getStrategicHorizon());
        policyContentService.enrichAdminDetail(p, detail);
        detail.put("available_years", policyContentService.collectUsedYears(p));
        return detail;
    }

    private Map<String, Object> policyPermissions(ObsPolicy p, User actor) {
        return Map.of(
                "can_write", rbacService.canWriteObsIndicator(actor, p),
                "can_decide", rbacService.canDecideObsIndicator(actor, p),
                "can_publish", rbacService.canPublishObsIndicator(actor, p),
                "can_delete", rbacService.canDeleteObsIndicator(actor));
    }

    private Map<String, Object> newsAdminRow(ObsPortalNewsItem item) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", item.getId());
        row.put("title", item.getTitle());
        row.put("published_on", item.getPublishedOn() != null ? item.getPublishedOn().toString() : null);
        row.put("image_path", item.getImagePath());
        row.put("image_file_name", item.getImageFileName());
        row.put("resource_type", item.getResourceType());
        row.put("external_url", item.getExternalUrl());
        row.put("document_path", item.getDocumentPath());
        row.put("document_file_name", item.getDocumentFileName());
        row.put("updated_at", item.getUpdatedAt() != null ? item.getUpdatedAt().toString() : null);
        return row;
    }

    private boolean policyLinkedToDomain(ObsPolicy p, Integer domainId) {
        return affiliationService.affiliationsPayload(p).get("domain_ids") instanceof List<?> ids && ids.contains(domainId);
    }

    private static boolean parsePublishFlag(Map<String, Object> data) {
        if (data == null || !data.containsKey("publish")) {
            return true;
        }
        Object raw = data.get("publish");
        if (raw == null) {
            return false;
        }
        if (raw instanceof Boolean b) {
            return b;
        }
        if (raw instanceof Number n) {
            return n.intValue() != 0;
        }
        String s = String.valueOf(raw).trim().toLowerCase();
        if (s.isEmpty() || "false".equals(s) || "0".equals(s) || "no".equals(s) || "off".equals(s)) {
            return false;
        }
        return "true".equals(s) || "1".equals(s) || "yes".equals(s) || "on".equals(s);
    }
}

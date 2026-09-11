package ma.gov.micepp.ims.observatoire.service.impl;

import jakarta.persistence.EntityManager;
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
import ma.gov.micepp.ims.observatoire.domain.entity.ObsMinistry;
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
import ma.gov.micepp.ims.observatoire.service.ObsStorageService;
import ma.gov.micepp.ims.observatoire.support.ObsAuditMeta;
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
            PasswordEncoder passwordEncoder) {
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
        auditService.writeAuditLog(actor.getId(), "update", "obs_domain", String.valueOf(d.getId()), ObsAuditMeta.of("slug", d.getSlug()));
        return domainRow(d, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> deleteDomain(User actor, Integer domainId) {
        ObsDomain d = domainRepository.findById(domainId).orElseThrow(() -> new NotFoundException("Introuvable"));
        if (!rbacService.canDeleteObsDomain(actor, d)) throw new ForbiddenException("Accès refusé");
        domainRepository.delete(d);
        auditService.writeAuditLog(actor.getId(), "delete", "obs_domain", String.valueOf(domainId), ObsAuditMeta.of("slug", d.getSlug()));
        return Map.of("ok", true);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listMinistries() {
        return ministryRepository.findAll().stream().sorted(Comparator.comparing(ObsMinistry::getLabel)).map(this::ministryRow).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> ministryForActor(User actor) {
        ObsMinistry m = rbacService.resolveObsMinistryForUser(actor);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("department_id", actor.getDepartmentId());
        out.put("ministry", m == null ? null : ministryRow(m));
        return out;
    }

    @Override
    @Transactional
    public Map<String, Object> createMinistry(User actor, Map<String, Object> data) {
        String label = ObsTextUtils.strip(String.valueOf(data.getOrDefault("label", "")));
        String abbr = ObsTextUtils.strip(String.valueOf(data.getOrDefault("abbr", "")));
        if (label.isEmpty() || abbr.isEmpty()) throw new ValidationException("Libellé et abréviation requis");
        ObsMinistry m = new ObsMinistry();
        m.setLabel(label);
        m.setAbbr(abbr);
        m.setSlug(ObsTextUtils.slugify(String.valueOf(data.getOrDefault("slug", abbr))));
        m.setIconKey(ObsTextUtils.strip(String.valueOf(data.getOrDefault("icon_key", "account_balance"))));
        ministryRepository.save(m);
        auditService.writeAuditLog(actor.getId(), "create", "obs_ministry", String.valueOf(m.getId()), ObsAuditMeta.of("slug", m.getSlug()));
        return ministryRow(m);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getMinistry(Integer ministryId) {
        return ministryRow(ministryRepository.findById(ministryId).orElseThrow(() -> new NotFoundException("Introuvable")));
    }

    @Override
    @Transactional
    public Map<String, Object> updateMinistry(User actor, Integer ministryId, Map<String, Object> data) {
        ObsMinistry m = ministryRepository.findById(ministryId).orElseThrow(() -> new NotFoundException("Introuvable"));
        for (String field : List.of("label", "abbr", "icon_key")) {
            if (data.containsKey(field) && data.get(field) != null) {
                switch (field) {
                    case "label" -> m.setLabel(ObsTextUtils.strip(String.valueOf(data.get(field))));
                    case "abbr" -> m.setAbbr(ObsTextUtils.strip(String.valueOf(data.get(field))));
                    case "icon_key" -> m.setIconKey(ObsTextUtils.strip(String.valueOf(data.get(field))));
                    default -> {}
                }
            }
        }
        ministryRepository.save(m);
        auditService.writeAuditLog(actor.getId(), "update", "obs_ministry", String.valueOf(m.getId()), ObsAuditMeta.of("slug", m.getSlug()));
        return ministryRow(m);
    }

    @Override
    @Transactional
    public Map<String, Object> deleteMinistry(User actor, Integer ministryId) {
        ObsMinistry m = ministryRepository.findById(ministryId).orElseThrow(() -> new NotFoundException("Introuvable"));
        ministryRepository.delete(m);
        auditService.writeAuditLog(actor.getId(), "delete", "obs_ministry", String.valueOf(ministryId), ObsAuditMeta.of("slug", m.getSlug()));
        return Map.of("ok", true);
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
            rows = rows.stream().filter(p -> policyLinkedToMinistry(p, ministryId)).toList();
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
        return bundle;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> policyHistory(User actor, Integer policyId) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        var logs = auditLogRepository.findByEntityTypeAndEntityIdOrderByTimestampDesc("obs_policy", String.valueOf(policyId));
        List<Map<String, Object>> items = logs.stream().map(log -> Map.<String, Object>of(
                "action", log.getAction(),
                "created_at", log.getTimestamp() != null ? log.getTimestamp().toString() : null,
                "meta", log.getMeta() == null ? Map.of() : log.getMeta())).toList();
        return Map.of("items", items);
    }

    @Override
    @Transactional
    public Map<String, Object> createPolicy(User actor, Map<String, Object> data) {
        ObsPolicy p = new ObsPolicy();
        workflowService.applyOwnershipOnCreate(p, actor, data);
        List<Integer> mIds = workflowService.resolveMinistryIdsForActor(actor, affiliationService.normalizeIdList(data.get("ministry_ids")));
        PolitiquePublique pol = p.getPolitiquePublique();
        List<Integer> dIds = pol != null && pol.getDomainId() != null ? List.of(pol.getDomainId()) : List.of();
        affiliationService.validateAffiliationIds(dIds, mIds);
        policyRepository.save(p);
        affiliationService.syncPolicyAffiliations(p, dIds, mIds);
        ObsPolicyIndicatorProfile profile = new ObsPolicyIndicatorProfile();
        profile.setPolicy(p);
        indicatorProfileRepository.save(profile);
        auditService.writeAuditLog(actor.getId(), "create", "obs_policy", String.valueOf(p.getId()), workflowService.workflowMeta(p));
        workflowService.afterCreateNotify(p, actor);
        return policyAdminDetail(p, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> savePolicyContent(User actor, Integer policyId, Map<String, Object> data) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.assertCanWrite(p, actor);
        if (data.containsKey("policy_context_plain")) p.setPolicyContextPlain((String) data.get("policy_context_plain"));
        if (data.containsKey("strategic_horizon")) {
            String raw = ObsTextUtils.strip(String.valueOf(data.get("strategic_horizon")));
            p.setStrategicHorizon(raw.isEmpty() ? null : raw);
        }
        if (data.containsKey("display_profile")) p.setDisplayProfile(String.valueOf(data.get("display_profile")));
        List<Integer> mIds = workflowService.resolveMinistryIdsForActor(actor,
                data.containsKey("ministry_ids") ? affiliationService.normalizeIdList(data.get("ministry_ids")) : null);
        affiliationService.syncPolicyAffiliations(p, null, mIds);
        workflowService.onContentSaved(p, actor, data);
        auditService.writeAuditLog(actor.getId(), "update", "obs_policy", String.valueOf(p.getId()), ObsAuditMeta.of("action", "content"));
        policyRepository.save(p);
        return policyAdminDetail(p, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> uploadPolicyDocument(User actor, Integer policyId, MultipartFile file) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.assertCanWrite(p, actor);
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
        auditService.writeAuditLog(actor.getId(), "submitted", "obs_policy", String.valueOf(p.getId()), workflowService.workflowMeta(p));
        policyRepository.save(p);
        return policyAdminDetail(p, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> decidePolicy(User actor, Integer policyId, Map<String, Object> data) {
        ObsPolicy p = rbacService.obsIndicatorForActor(actor, policyId);
        if (p == null) throw new NotFoundException("Introuvable");
        workflowService.decide(p, actor, String.valueOf(data.getOrDefault("status", "")), (String) data.get("rejection_reason"));
        policyRepository.save(p);
        return policyAdminDetail(p, actor);
    }

    @Override
    @Transactional
    public Map<String, Object> publishPolicy(User actor, Integer policyId, Map<String, Object> data) {
        ObsPolicy p = policyRepository.findById(policyId).orElseThrow(() -> new NotFoundException("Introuvable"));
        boolean publish = data.get("publish") == null || Boolean.parseBoolean(String.valueOf(data.get("publish")));
        workflowService.publish(p, actor, publish);
        policyRepository.save(p);
        return policyAdminDetail(p, actor);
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
        policyRepository.delete(p);
        return Map.of("ok", true);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> listAvailablePolitiques(User actor, Integer excludePolicyId) {
        List<Integer> linked = policyRepository.findAll().stream()
                .map(ObsPolicy::getPolitiquePubliqueId).filter(id -> id != null).toList();
        Specification<PolitiquePublique> spec = rbacService.politiqueListScope(actor);
        List<PolitiquePublique> rows = politiquePubliqueRepository.findAll(spec).stream()
                .filter(p -> p.getDeletedAt() == null)
                .filter(p -> !linked.contains(p.getId()))
                .sorted(Comparator.comparing(PolitiquePublique::getUpdatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
        List<Map<String, Object>> items = rows.stream().map(p -> Map.<String, Object>of("id", p.getId(), "title", workflowService.politiqueDisplayTitle(p))).toList();
        return Map.of("items", items);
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
        return Map.of("id", row.getId(), "year", row.getYear(), "is_default", row.getIsDefault());
    }

    @Override
    @Transactional
    public Map<String, Object> deleteReferenceYear(User actor, Integer yearId) {
        if (!referenceYearRepository.existsById(yearId)) throw new NotFoundException("Introuvable");
        referenceYearRepository.deleteById(yearId);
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
        ObsPortalNewsItem item = new ObsPortalNewsItem();
        item.setTitle(ObsTextUtils.strip(fields.get("title")));
        item.setPublishedOn(LocalDate.parse(fields.get("published_on")));
        item.setResourceType(fields.getOrDefault("resource_type", "link"));
        item.setExternalUrl(fields.get("external_url"));
        newsRepository.save(item);
        if (image != null && !image.isEmpty()) {
            Map<String, Object> saved = storageService.savePortalNewsImage(item.getId(), image);
            item.setImagePath(String.valueOf(saved.get("path")));
            item.setImageFileName(String.valueOf(saved.get("file_name")));
        }
        if (document != null && !document.isEmpty()) {
            Map<String, Object> saved = storageService.savePortalNewsDocument(item.getId(), document);
            item.setDocumentPath(String.valueOf(saved.get("path")));
            item.setDocumentFileName(String.valueOf(saved.get("file_name")));
        }
        newsRepository.save(item);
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
            Map<String, Object> saved = storageService.savePortalNewsImage(item.getId(), image);
            item.setImagePath(String.valueOf(saved.get("path")));
            item.setImageFileName(String.valueOf(saved.get("file_name")));
        }
        if (document != null && !document.isEmpty()) {
            Map<String, Object> saved = storageService.savePortalNewsDocument(item.getId(), document);
            item.setDocumentPath(String.valueOf(saved.get("path")));
            item.setDocumentFileName(String.valueOf(saved.get("file_name")));
        }
        newsRepository.save(item);
        return newsAdminRow(item);
    }

    @Override
    @Transactional
    public Map<String, Object> deletePortalNews(User actor, Integer itemId) {
        ObsPortalNewsItem item = newsRepository.findById(itemId).orElseThrow(() -> new NotFoundException("Introuvable"));
        newsRepository.delete(item);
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
        return Map.of(
                "page_key", pageKey,
                "label", ObsPortalPages.LABELS.get(pageKey),
                "content", publicService.getPageContent(pageKey),
                "updated_at", row != null && row.getUpdatedAt() != null ? row.getUpdatedAt().toString() : null);
    }

    @Override
    @Transactional
    public Map<String, Object> adminPageContentPut(User actor, String pageKey, Map<String, Object> payload) {
        if (!ObsPortalPages.isValid(pageKey)) throw new NotFoundException("Page introuvable");
        @SuppressWarnings("unchecked")
        Map<String, Object> content = payload.containsKey("content") && payload.get("content") instanceof Map
                ? (Map<String, Object>) payload.get("content") : payload;
        ObsPortalPageContent row = pageContentRepository.findByPageKey(pageKey).orElseGet(() -> {
            ObsPortalPageContent n = new ObsPortalPageContent();
            n.setPageKey(pageKey);
            return n;
        });
        row.setContentJson(content);
        pageContentRepository.save(row);
        return Map.of("page_key", pageKey, "content", content);
    }

    @Override
    @Transactional
    public Map<String, Object> adminPageContentUploadAsset(User actor, String pageKey, String assetKey, MultipartFile file) {
        Map<String, Object> saved = storageService.savePortalContentAsset(pageKey, assetKey, file);
        Map<String, Object> content = publicService.getPageContent(pageKey);
        content.put(assetKey + "_path", saved.get("path"));
        return adminPageContentPut(actor, pageKey, content);
    }

    // Matrix / cartography admin — simplified CRUD stubs returning basic payloads
    @Override public List<Map<String, Object>> listCartographyDomainsAdmin() { return listCartographyAvailableDomains(); }
    @Override public List<Map<String, Object>> listCartographyAvailableDomains() {
        return domainRepository.findAll().stream().map(d -> Map.<String, Object>of("id", d.getId(), "slug", d.getSlug(), "label", d.getLabel())).toList();
    }
    @Override @Transactional public Map<String, Object> createCartographyDomain(User actor, Map<String, Object> data) {
        ObsCartographyNode node = new ObsCartographyNode();
        node.setObsDomain(domainRepository.getReferenceById(Integer.parseInt(String.valueOf(data.get("obs_domain_id")))));
        node.setLabel(String.valueOf(data.get("label")));
        node.setDescription((String) data.get("description"));
        cartographyNodeRepository.save(node);
        return Map.of("id", node.getId());
    }
    @Override public Map<String, Object> getCartographyDomain(Integer domainId) { return Map.of("domain_id", domainId); }
    @Override @Transactional public Map<String, Object> updateCartographyDomain(User actor, Integer domainId, Map<String, Object> data) { return getCartographyDomain(domainId); }
    @Override @Transactional public Map<String, Object> deleteCartographyDomain(User actor, Integer domainId) { return Map.of("ok", true); }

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
        return Map.of("id", e.getId());
    }
    @Override public Map<String, Object> getInterdependencePolicy(Integer policyId) { return Map.of("policy_id", policyId); }
    @Override @Transactional public Map<String, Object> updateInterdependencePolicy(User actor, Integer policyId, Map<String, Object> data) { return getInterdependencePolicy(policyId); }
    @Override @Transactional public Map<String, Object> deleteInterdependencePolicy(User actor, Integer policyId) { return Map.of("ok", true); }

    @Override public List<Map<String, Object>> listStakeholderPoliciesAdmin() { return listInterdependencePoliciesAdmin(); }
    @Override public List<Map<String, Object>> listStakeholderAvailablePolicies(Integer domainId) { return listInterdependenceAvailablePolicies(domainId); }
    @Override @Transactional public Map<String, Object> createStakeholderPolicy(User actor, Map<String, Object> data) {
        ObsPolicyStakeholderEntry e = new ObsPolicyStakeholderEntry();
        e.setPolicy(policyRepository.getReferenceById(Integer.parseInt(String.valueOf(data.get("policy_id")))));
        e.setRingLevel(Integer.parseInt(String.valueOf(data.getOrDefault("ringLevel", 1))));
        e.setActorCode(String.valueOf(data.get("actorCode")));
        e.setDescription((String) data.get("description"));
        stakeholderRepository.save(e);
        return Map.of("id", e.getId());
    }
    @Override public Map<String, Object> getStakeholderPolicy(Integer policyId) { return Map.of("policy_id", policyId); }
    @Override @Transactional public Map<String, Object> updateStakeholderPolicy(User actor, Integer policyId, Map<String, Object> data) { return getStakeholderPolicy(policyId); }
    @Override @Transactional public Map<String, Object> deleteStakeholderPolicy(User actor, Integer policyId) { return Map.of("ok", true); }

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
        return Map.of("id", e.getId());
    }
    @Override public Map<String, Object> getRiskPolicy(Integer policyId) { return Map.of("policy_id", policyId); }
    @Override @Transactional public Map<String, Object> updateRiskPolicy(User actor, Integer policyId, Map<String, Object> data) { return getRiskPolicy(policyId); }
    @Override @Transactional public Map<String, Object> deleteRiskPolicy(User actor, Integer policyId) { return Map.of("ok", true); }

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

    private Map<String, Object> ministryRow(ObsMinistry m) {
        return Map.of("id", m.getId(), "slug", m.getSlug(), "abbr", m.getAbbr(), "label", m.getLabel(), "icon_key", m.getIconKey(), "usage", Map.of("total", 0));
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
        return row;
    }

    private Map<String, Object> policyAdminDetail(ObsPolicy p, User actor) {
        Map<String, Object> detail = new LinkedHashMap<>(policyListRow(p, actor));
        detail.put("policy_context_plain", p.getPolicyContextPlain());
        detail.put("strategic_horizon", p.getStrategicHorizon());
        detail.put("rich_texts", Map.of());
        detail.put("documents", List.of());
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
        return row;
    }

    private boolean policyLinkedToDomain(ObsPolicy p, Integer domainId) {
        return affiliationService.affiliationsPayload(p).get("domain_ids") instanceof List<?> ids && ids.contains(domainId);
    }

    private boolean policyLinkedToMinistry(ObsPolicy p, Integer ministryId) {
        return affiliationService.affiliationsPayload(p).get("ministry_ids") instanceof List<?> ids && ids.contains(ministryId);
    }
}

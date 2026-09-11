package ma.gov.micepp.ims.observatoire.service.impl;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.admin.repository.PolitiquePubliqueRepository;
import ma.gov.micepp.ims.common.exception.ForbiddenException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.common.security.RbacService;
import ma.gov.micepp.ims.domain.constants.ObsIndicatorStatus;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.service.NotificationDispatchService;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRepository;
import ma.gov.micepp.ims.observatoire.service.ObsAffiliationService;
import ma.gov.micepp.ims.observatoire.service.ObsIndicateurWorkflowService;
import ma.gov.micepp.ims.observatoire.support.ObsTextUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Slf4j
@Service
public class ObsIndicateurWorkflowServiceImpl implements ObsIndicateurWorkflowService {

    private final RbacService rbacService;
    private final ObsPolicyRepository obsPolicyRepository;
    private final PolitiquePubliqueRepository politiquePubliqueRepository;
    private final ObsAffiliationService affiliationService;
    private final NotificationDispatchService notificationDispatchService;

    public ObsIndicateurWorkflowServiceImpl(
            RbacService rbacService,
            ObsPolicyRepository obsPolicyRepository,
            PolitiquePubliqueRepository politiquePubliqueRepository,
            ObsAffiliationService affiliationService,
            NotificationDispatchService notificationDispatchService) {
        this.rbacService = rbacService;
        this.obsPolicyRepository = obsPolicyRepository;
        this.politiquePubliqueRepository = politiquePubliqueRepository;
        this.affiliationService = affiliationService;
        this.notificationDispatchService = notificationDispatchService;
    }

    @Override
    public Map<String, Object> workflowMeta(ObsPolicy p) {
        Map<String, Object> meta = new LinkedHashMap<>();
        PolitiquePublique pol = resolvePolitique(p);
        meta.put("workflow_status", p.getWorkflowStatus());
        meta.put("rejection_reason", p.getRejectionReason());
        meta.put("politique_publique_id", p.getPolitiquePubliqueId());
        meta.put("politique_publique_title", pol != null ? politiqueDisplayTitle(pol) : null);
        meta.put("inherited_domain_id", pol != null ? pol.getDomainId() : null);
        meta.put("inherited_department_id", pol != null ? pol.getDepartmentId() : p.getDepartmentId());
        meta.put("created_by_user_id", p.getCreatedByUserId());
        meta.put("created_by_name", initializedUserName(p.getCreatedBy()));
        meta.put("department_id", p.getDepartmentId());
        meta.put("published_at", p.getPublishedAt() != null ? p.getPublishedAt().toString() : null);
        meta.put("published_by_user_id", p.getPublishedByUserId());
        meta.put("is_published", ObsIndicatorStatus.PUBLISHED.equals(p.getWorkflowStatus()));
        return meta;
    }

    private PolitiquePublique resolvePolitique(ObsPolicy p) {
        Integer polId = p.getPolitiquePubliqueId();
        if (polId != null) {
            return politiquePubliqueRepository.findById(polId).orElse(null);
        }
        PolitiquePublique pol = p.getPolitiquePublique();
        if (pol == null || pol.getId() == null) {
            return null;
        }
        return politiquePubliqueRepository.findById(pol.getId()).orElse(null);
    }

    private static String initializedUserName(User creator) {
        if (creator == null || !org.hibernate.Hibernate.isInitialized(creator)) {
            return null;
        }
        return creator.getFullName() != null ? creator.getFullName() : creator.getUsername();
    }

    @Override
    public void applyOwnershipOnCreate(ObsPolicy p, User actor, Map<String, Object> data) {
        if (!rbacService.canCreateObsIndicator(actor)) {
            throw new ForbiddenException("Accès refusé");
        }
        Object rawPol = data.get("politique_publique_id");
        if (rawPol == null || String.valueOf(rawPol).isBlank() || "0".equals(String.valueOf(rawPol))) {
            throw new ValidationException("La politique publique est obligatoire.");
        }
        int politiqueId = Integer.parseInt(String.valueOf(rawPol));
        rbacService.assertPolitiqueLinkAllowed(actor, politiqueId);
        if (obsPolicyRepository.existsByPolitiquePubliqueId(politiqueId)) {
            throw new ValidationException("Cette politique publique a déjà un indicateur. Choisissez une autre politique.");
        }
        PolitiquePublique pol = politiquePubliqueRepository.findById(politiqueId).orElseThrow(() -> new ValidationException("Politique publique introuvable."));
        p.setPolitiquePublique(pol);
        syncFromPolitique(p, actor);
        p.setCreatedBy(actor);
        p.setRejectionReason(null);
        boolean publishNow = isTruthy(data.get("publish_now")) || isTruthy(data.get("publish"));
        if (rbacService.isAdmin(actor) && publishNow) {
            p.setWorkflowStatus(ObsIndicatorStatus.PUBLISHED);
            p.setPublishedAt(Instant.now());
            p.setPublishedBy(actor);
        } else if (rbacService.isAdmin(actor)) {
            p.setWorkflowStatus(ObsIndicatorStatus.DRAFT);
        } else {
            // Brouillon temporaire pour permettre upload + contenu, puis passage en validation à l'enregistrement.
            p.setWorkflowStatus(ObsIndicatorStatus.DRAFT);
        }
    }

    @Override
    public List<Integer> resolveMinistryIdsForActor(User actor, List<Integer> ministryIds) {
        Department dept = actor == null ? null : actor.getDepartment();
        Integer createdId = affiliationService.ensureMinistryFromDepartment(dept);
        return createdId != null ? List.of(createdId) : List.of();
    }

    @Override
    public void submitForReview(ObsPolicy p, User actor) {
        if (rbacService.isCreator(actor) && !actor.getId().equals(p.getCreatedByUserId())) {
            throw new ForbiddenException("Accès refusé");
        }
        if (!(rbacService.isCreator(actor) || rbacService.isAdmin(actor))) {
            throw new ForbiddenException("Accès refusé");
        }
        if (!ObsIndicatorStatus.DRAFT.equals(p.getWorkflowStatus())) {
            throw new ValidationException("Seul un brouillon peut être soumis pour validation.");
        }
        p.setWorkflowStatus(ObsIndicatorStatus.IN_REVIEW);
        p.setRejectionReason(null);
        notifyValidators(p, actor);
    }

    @Override
    public void afterCreateNotify(ObsPolicy p, User actor) {
        if (ObsIndicatorStatus.IN_REVIEW.equals(p.getWorkflowStatus())) {
            notifyValidators(p, actor);
        }
    }

    @Override
    public void onContentSaved(ObsPolicy p, User actor, Map<String, Object> data) {
        if (data.containsKey("politique_publique_id")) {
            Object raw = data.get("politique_publique_id");
            if (raw == null || String.valueOf(raw).isBlank() || "0".equals(String.valueOf(raw))) {
                throw new ValidationException("La politique publique est obligatoire.");
            }
            int newId = Integer.parseInt(String.valueOf(raw));
            rbacService.assertPolitiqueLinkAllowed(actor, newId);
            if (obsPolicyRepository.existsByPolitiquePubliqueIdAndIdNot(newId, p.getId())) {
                throw new ValidationException("Cette politique publique a déjà un indicateur. Choisissez une autre politique.");
            }
            PolitiquePublique pol = politiquePubliqueRepository.findById(newId).orElseThrow(() -> new ValidationException("Politique publique introuvable."));
            p.setPolitiquePublique(pol);
        }
        syncFromPolitique(p, actor);
        if (p.getPolitiquePublique() != null && p.getPolitiquePublique().getDomainId() != null) {
            affiliationService.syncPolicyAffiliations(p, List.of(p.getPolitiquePublique().getDomainId()), null);
        }
        if (rbacService.isCreator(actor)
                && (ObsIndicatorStatus.REJECTED.equals(p.getWorkflowStatus())
                        || ObsIndicatorStatus.DRAFT.equals(p.getWorkflowStatus()))) {
            boolean wasRejected = ObsIndicatorStatus.REJECTED.equals(p.getWorkflowStatus());
            p.setWorkflowStatus(ObsIndicatorStatus.IN_REVIEW);
            p.setRejectionReason(null);
            if (wasRejected) {
                notificationDispatchService.resolvePendingNotificationsForRecipient(
                        notificationDispatchService.entityTypeObsIndicateur(), p.getId(), actor.getId(), actor.getId());
            }
            notifyValidators(
                    p,
                    actor,
                    wasRejected
                            ? "Nouvelle version après rejet — à accepter ou rejeter."
                            : null);
        }
    }

    @Override
    public void decide(ObsPolicy p, User actor, String status, String rejectionReason) {
        if (!rbacService.canDecideObsIndicator(actor, p)) {
            throw new ForbiddenException("Accès refusé");
        }
        if (!ObsIndicatorStatus.IN_REVIEW.equals(p.getWorkflowStatus())) {
            throw new ValidationException("Cet indicateur n'est pas en attente de décision.");
        }
        String entityType = notificationDispatchService.entityTypeObsIndicateur();
        if ("rejected".equals(status)) {
            String reason = ObsTextUtils.strip(rejectionReason);
            if (reason.isEmpty()) {
                throw new ValidationException("Le motif de rejet est obligatoire.");
            }
            p.setWorkflowStatus(ObsIndicatorStatus.REJECTED);
            p.setRejectionReason(reason);
            notificationDispatchService.resolvePendingNotifications(entityType, p.getId(), actor.getId());
            if (p.getCreatedByUserId() != null) {
                notificationDispatchService.notifyCreatorIndicatorDecision(
                        p.getCreatedByUserId(), p.getDepartmentId(), p.getId(), false, reason, actor);
            }
            return;
        }
        if ("validated".equals(status) || "accepted".equals(status)) {
            p.setWorkflowStatus(ObsIndicatorStatus.VALIDATED);
            p.setRejectionReason(null);
            notificationDispatchService.resolvePendingNotifications(entityType, p.getId(), actor.getId());
            notificationDispatchService.notifyAdminsIndicatorReadyToPublish(
                    p.getId(), resolveDepartmentId(p, actor), actor, p.getTitle());
            return;
        }
        throw new ValidationException("Statut de décision invalide (validated|rejected).");
    }

    @Override
    public void publish(ObsPolicy p, User actor, boolean publish) {
        if (!rbacService.canPublishObsIndicator(actor, p)) {
            throw new ForbiddenException("Accès refusé");
        }
        String entityType = notificationDispatchService.entityTypeObsIndicateur();
        if (publish) {
            p.setWorkflowStatus(ObsIndicatorStatus.PUBLISHED);
            p.setPublishedAt(Instant.now());
            p.setPublishedBy(actor);
            p.setRejectionReason(null);
            affiliationService.ensurePublicAffiliations(p);
        } else {
            p.setWorkflowStatus(ObsIndicatorStatus.VALIDATED);
            p.setPublishedAt(null);
            p.setPublishedBy(null);
        }
        notificationDispatchService.resolvePendingNotifications(entityType, p.getId(), actor.getId());
    }

    @Override
    public void assertCanWrite(ObsPolicy p, User actor) {
        if (!rbacService.canWriteObsIndicator(actor, p)) {
            throw new ForbiddenException("Accès refusé");
        }
    }

    @Override
    public void assertCanDelete(ObsPolicy p, User actor) {
        if (!rbacService.canDeleteObsIndicator(actor)) {
            throw new ForbiddenException("Accès refusé");
        }
    }

    @Override
    public void assertCanUploadDocument(ObsPolicy p, User actor) {
        // PDF uniquement pendant la saisie (brouillon) ou après rejet — pas en validation / publié.
        if (!rbacService.canWriteObsIndicator(actor, p)) {
            throw new ForbiddenException(
                    "Le téléversement de fichiers n'est autorisé qu'à l'enregistrement (création) ou après un rejet.");
        }
    }

    @Override
    public String politiqueDisplayTitle(PolitiquePublique pol) {
        Map<String, Object> pm = pol.getPolicyMeta() == null ? Map.of() : pol.getPolicyMeta();
        String title;
        if ("__autre__".equals(pm.get("intituleSelection"))) {
            title = ObsTextUtils.strip(String.valueOf(pm.getOrDefault("intituleAutre", pm.getOrDefault("intitulePolitique", ""))));
        } else {
            title = ObsTextUtils.strip(String.valueOf(pm.getOrDefault("intituleSelection", pm.getOrDefault("intitulePolitique", ""))));
        }
        if (title.isEmpty()) {
            title = ObsTextUtils.strip(pol.getReferentielTitle());
        }
        return title.isEmpty() ? "Politique #" + pol.getId() : title;
    }

    private void syncFromPolitique(ObsPolicy p, User actor) {
        PolitiquePublique pol = p.getPolitiquePublique();
        if (pol == null || pol.getDeletedAt() != null) {
            throw new ValidationException("Politique publique introuvable.");
        }
        if (!rbacService.canReadPolitique(actor, pol) && !rbacService.isAdmin(actor)) {
            throw new ForbiddenException("Politique publique hors de votre périmètre.");
        }
        if (pol.getDomainId() == null) {
            throw new ValidationException("La politique publique doit avoir un domaine d'action.");
        }
        // Domaine / département hérités de la politique (département du créateur à la création)
        p.setDomain(pol.getDomain());
        p.setDepartment(pol.getDepartment());
        String title = politiqueDisplayTitle(pol);
        p.setTitle(title);
        if (!ObsTextUtils.hasText(p.getSlug())) {
            p.setSlug(ObsTextUtils.slugify(title));
        }
    }

    private void notifyValidators(ObsPolicy p, User actor) {
        notifyValidators(p, actor, null);
    }

    private void notifyValidators(ObsPolicy p, User actor, String detailSuffix) {
        Integer departmentId = resolveDepartmentId(p, actor);
        if (departmentId == null) {
            log.warn("Pas de département pour notifier les validateurs (indicateur {})", p.getId());
            return;
        }
        Integer policyId = p.getId();
        String who = actor.getFullName() != null ? actor.getFullName() : actor.getUsername();
        String suffix = detailSuffix;
        Runnable send = () -> notificationDispatchService.notifyValidatorsPendingReview(
                actor,
                departmentId,
                notificationDispatchService.entityTypeObsIndicateur(),
                policyId,
                who,
                suffix);
        if (TransactionSynchronizationManager.isSynchronizationActive()
                && TransactionSynchronizationManager.isActualTransactionActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    send.run();
                }
            });
        } else {
            send.run();
        }
    }

    private Integer resolveDepartmentId(ObsPolicy p, User actor) {
        if (p.getDepartmentId() != null) return p.getDepartmentId();
        if (p.getDepartment() != null && p.getDepartment().getId() != null) return p.getDepartment().getId();
        PolitiquePublique pol = p.getPolitiquePublique();
        if (pol != null && pol.getDepartmentId() != null) return pol.getDepartmentId();
        if (pol != null && pol.getDepartment() != null) return pol.getDepartment().getId();
        return actor != null ? actor.getDepartmentId() : null;
    }

    private boolean isTruthy(Object v) {
        if (v == null) return false;
        if (v instanceof Boolean b) return b;
        String s = String.valueOf(v).trim().toLowerCase();
        return "1".equals(s) || "true".equals(s) || "yes".equals(s);
    }
}

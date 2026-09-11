package ma.gov.micepp.ims.cncpp.common;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Supplier;
import java.util.stream.Collectors;
import ma.gov.micepp.ims.admin.repository.ChecklistAdoptionSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.EvaluationNoteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.FormalisationSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.InterdependanceSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.PartiePrenanteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.ProblematiqueSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.RisqueSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.ValidationCadrageSubmissionRepository;
import ma.gov.micepp.ims.common.exception.ForbiddenException;
import ma.gov.micepp.ims.common.exception.GoneException;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.common.security.CurrentUserService;
import ma.gov.micepp.ims.common.security.RbacService;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1PublishRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;
import ma.gov.micepp.ims.cncpp.phase1.payload.Phase1PayloadService;
import ma.gov.micepp.ims.cncpp.phase2.payload.EvaluationNotePayloadService;
import ma.gov.micepp.ims.cncpp.workflow.CncppSubmissionWorkflowService;
import ma.gov.micepp.ims.domain.entity.CncppSubmission;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.service.NotificationDispatchService;
import ma.gov.micepp.ims.politique.support.PolitiqueMetaSupport;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CncppSubmissionOrchestrator {

    private final CurrentUserService currentUserService;
    private final RbacService rbacService;
    private final CncppSubmissionWorkflowService workflowService;
    private final SubmissionEntityStore entityStore;
    private final SubmissionPayloadPersistService payloadPersistService;
    private final CncppAuditHelper auditHelper;
    private final NotificationDispatchService notificationService;
    private final Phase1PayloadService phase1PayloadService;
    private final EvaluationNotePayloadService evaluationNotePayloadService;
    private final InterdependanceSubmissionRepository interdependanceRepository;
    private final PartiePrenanteSubmissionRepository partiePrenanteRepository;
    private final RisqueSubmissionRepository risqueRepository;
    private final ValidationCadrageSubmissionRepository validationCadrageRepository;
    private final ProblematiqueSubmissionRepository problematiqueRepository;
    private final EvaluationNoteSubmissionRepository evaluationNoteRepository;
    private final FormalisationSubmissionRepository formalisationRepository;
    private final ChecklistAdoptionSubmissionRepository checklistRepository;
    private final CncppCadrageContextService cadrageContextService;

    public CncppSubmissionOrchestrator(
            CurrentUserService currentUserService,
            RbacService rbacService,
            CncppSubmissionWorkflowService workflowService,
            SubmissionEntityStore entityStore,
            SubmissionPayloadPersistService payloadPersistService,
            CncppAuditHelper auditHelper,
            NotificationDispatchService notificationService,
            Phase1PayloadService phase1PayloadService,
            EvaluationNotePayloadService evaluationNotePayloadService,
            InterdependanceSubmissionRepository interdependanceRepository,
            PartiePrenanteSubmissionRepository partiePrenanteRepository,
            RisqueSubmissionRepository risqueRepository,
            ValidationCadrageSubmissionRepository validationCadrageRepository,
            ProblematiqueSubmissionRepository problematiqueRepository,
            EvaluationNoteSubmissionRepository evaluationNoteRepository,
            FormalisationSubmissionRepository formalisationRepository,
            ChecklistAdoptionSubmissionRepository checklistRepository,
            CncppCadrageContextService cadrageContextService) {
        this.currentUserService = currentUserService;
        this.rbacService = rbacService;
        this.workflowService = workflowService;
        this.entityStore = entityStore;
        this.payloadPersistService = payloadPersistService;
        this.auditHelper = auditHelper;
        this.notificationService = notificationService;
        this.phase1PayloadService = phase1PayloadService;
        this.evaluationNotePayloadService = evaluationNotePayloadService;
        this.interdependanceRepository = interdependanceRepository;
        this.partiePrenanteRepository = partiePrenanteRepository;
        this.risqueRepository = risqueRepository;
        this.validationCadrageRepository = validationCadrageRepository;
        this.problematiqueRepository = problematiqueRepository;
        this.evaluationNoteRepository = evaluationNoteRepository;
        this.formalisationRepository = formalisationRepository;
        this.checklistRepository = checklistRepository;
        this.cadrageContextService = cadrageContextService;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> list(ActivityType type, boolean archived) {
        User user = currentUserService.requireCurrentUser();
        if (archived && !rbacService.canViewArchiveList(user)) {
            throw new ForbiddenException("Les créateurs ne peuvent pas consulter les archives.");
        }
        List<CncppSubmissionView> rows = loadAll(type).stream()
                .filter(s -> archived ? s.getDeletedAt() != null : s.getDeletedAt() == null)
                .filter(s -> rbacService.canReadSubmission(user, access(s)))
                .sorted(Comparator.comparing(CncppSubmissionView::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
        List<Map<String, Object>> items = rows.stream()
                .map(s -> SubmissionSerializationHelper.listItem(type, s, resolveTitle(s)))
                .collect(Collectors.toList());
        return SubmissionSerializationHelper.itemsWrapper(items);
    }

    @Transactional
    public Map<String, Object> create(
            ActivityType type, Phase1SubmissionRequest request, boolean requirePolitique, boolean questionnaire) {
        User user = currentUserService.requireCurrentUser();
        if (!rbacService.canCreateSubmission(user)) {
            throw new ForbiddenException("Seuls les créateurs peuvent soumettre des saisies.");
        }
        rbacService.assertPolitiqueLinkAllowed(user, request.politiquePubliqueId());
        if (requirePolitique && request.politiquePubliqueId() == null) {
            throw new ValidationException("politiquePubliqueId requis");
        }
        cadrageContextService.assertUniqueForPolitique(type, request.politiquePubliqueId(), null);
        Map<String, Object> payload = buildPayload(type, toBody(request));
        if (type.entityType().startsWith("phase1:")) {
            phase1PayloadService.ensureRisquesValid(type.slug(), payload);
        }
        if (type == ActivityType.VALIDATION_CADRAGE) {
            List<String> filled = workflowService.validationCadrageNewlyFilledSections(Map.of(), payload);
            SubmissionSerializationHelper.appendHistory(
                    payload, "created", user, workflowService.validationCadrageCreatedSummary(filled), null);
        } else {
            SubmissionSerializationHelper.appendHistory(payload, "created", user, createdSummary(type), null);
        }
        String initialStatus = rbacService.isAdmin(user)
                ? CncppSubmissionWorkflowService.STATUS_VALIDATED
                : CncppSubmissionWorkflowService.STATUS_IN_REVIEW;
        CncppSubmission entity = entityStore.newEntity(type);
        entity.setPolitiquePubliqueId(request.politiquePubliqueId());
        entity.setUserId(user.getId());
        entity.setUser(user);
        entity.setDepartmentId(user.getDepartmentId());
        entity.setDepartment(user.getDepartment());
        entity.setStatus(initialStatus);
        entity.setDeletedAt(null);
        entity.setPayload(payload);
        entity.setCreatedAt(Instant.now());
        entity.setUpdatedAt(Instant.now());
        entityStore.save(type, entity);
        auditHelper.auditSubmission(
                user.getId(),
                auditHelper.submissionActionForSave(true, initialStatus, false),
                type.entityType(),
                entity.getId(),
                auditHelper.submissionAuditMeta(entity, Map.of("activity_type", type.slug())));
        if (CncppSubmissionWorkflowService.STATUS_IN_REVIEW.equals(initialStatus)) {
            notificationService.notifyValidatorsPendingReview(
                    user,
                    entity.getDepartmentId(),
                    type.entityType(),
                    entity.getId(),
                    user.getFullName() != null ? user.getFullName() : user.getUsername(),
                    null);
        }
        return detail(type, entityStore.find(type, entity.getId()).orElse(entity));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> get(ActivityType type, String submissionId) {
        return get(type, submissionId, false);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> get(ActivityType type, String submissionId, boolean healCreatedHistory) {
        User user = currentUserService.requireCurrentUser();
        CncppSubmissionView sub = requireReadable(type, submissionId, user, false);
        if (sub.getDeletedAt() != null && !rbacService.canViewArchiveList(user)) {
            throw new NotFoundException("Introuvable");
        }
        return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
    }

    @Transactional
    public Map<String, Object> update(
            ActivityType type,
            String submissionId,
            Phase1SubmissionRequest request,
            boolean requirePolitiqueOnMissing,
            boolean questionnaire) {
        User user = currentUserService.requireCurrentUser();
        CncppSubmissionView sub = requireReadable(type, submissionId, user, true);
        if (sub.getDeletedAt() != null) {
            throw new GoneException("Soumission supprimée");
        }
        if (!rbacService.canWriteSubmission(user, access(sub))
                && !(type == ActivityType.VALIDATION_CADRAGE
                        && rbacService.isCreator(user)
                        && user.getId().equals(sub.getUserId()))) {
            throw new ForbiddenException();
        }
        rbacService.assertPolitiqueLinkAllowed(user, request.politiquePubliqueId());
        Integer nextPolitiqueId =
                request.politiquePubliqueId() != null ? request.politiquePubliqueId() : sub.getPolitiquePubliqueId();
        cadrageContextService.assertUniqueForPolitique(type, nextPolitiqueId, sub.getId());
        Map<String, Object> nextPayload = buildPayload(type, toBody(request));
        if (type.entityType().startsWith("phase1:")) {
            phase1PayloadService.ensureRisquesValid(type.slug(), nextPayload);
        }
        nextPayload.put("history", sub.getPayload() != null ? sub.getPayload().get("history") : new ArrayList<>());
        if (type == ActivityType.VALIDATION_CADRAGE
                && !rbacService.canWriteSubmission(user, access(sub))
                && !workflowService.creatorMayPatchValidationCadrage(sub, nextPayload)) {
            throw new ForbiddenException(
                    "Cette section de la note de cadrage est déjà enregistrée. "
                            + "Elle ne peut être modifiée qu'après un rejet du validateur.");
        }
        boolean wasRejected = CncppSubmissionWorkflowService.STATUS_REJECTED.equals(sub.getStatus());
        Map<String, Object> previousPayload =
                sub.getPayload() == null ? Map.of() : new LinkedHashMap<>(sub.getPayload());
        if (type == ActivityType.VALIDATION_CADRAGE && wasRejected) {
            if (!workflowService.creatorMayPatchValidationCadrage(sub, nextPayload)) {
                throw new ForbiddenException(
                        "Seules les parties rejetées de la note de cadrage peuvent être modifiées.");
            }
            workflowService.prepareValidationCadragePayloadAfterRejectedEdit(
                    previousPayload, nextPayload, request.vcdAddressedSections());
        }
        List<Map<String, Object>> changes =
                SubmissionSerializationHelper.payloadChanges(previousPayload, nextPayload);
        // Rejet + aucun changement de contenu : ne pas renvoyer en validation ni historiser.
        if (wasRejected && changes.isEmpty()) {
            return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
        }
        if (type == ActivityType.VALIDATION_CADRAGE) {
            List<String> filled =
                    workflowService.validationCadrageNewlyFilledSections(previousPayload, nextPayload);
            if (!filled.isEmpty()) {
                SubmissionSerializationHelper.appendHistory(
                        nextPayload,
                        "created",
                        user,
                        workflowService.validationCadrageCreatedSummary(filled),
                        changes.isEmpty() ? null : changes);
            } else if (!changes.isEmpty()) {
                SubmissionSerializationHelper.appendHistory(
                        nextPayload, "updated", user, "Note de cadrage modifiée.", changes);
            }
        } else if (!changes.isEmpty()) {
            SubmissionSerializationHelper.appendHistory(
                    nextPayload, "updated", user, "Saisie modifiée.", changes);
        }
        payloadPersistService.persist(sub, nextPayload);
        if (request.politiquePubliqueId() != null) {
            sub.setPolitiquePubliqueId(request.politiquePubliqueId());
        } else if (requirePolitiqueOnMissing && sub.getPolitiquePubliqueId() == null) {
            throw new ValidationException("politiquePubliqueId requis");
        }
        sub.setUpdatedAt(Instant.now());
        workflowService.onSubmissionContentSaved(sub, user, type.entityType());
        if (type == ActivityType.VALIDATION_CADRAGE && rbacService.isCreator(user) && !wasRejected) {
            List<String> filled =
                    workflowService.validationCadrageNewlyFilledSections(previousPayload, nextPayload);
            workflowService.notifyValidatorsAfterVcdSectionFill(sub, user, type.entityType(), filled);
        }
        auditHelper.auditSubmission(
                user.getId(),
                auditHelper.submissionActionForSave(false, sub.getStatus(), wasRejected),
                type.entityType(),
                sub.getId(),
                auditHelper.submissionAuditMeta(sub, Map.of("activity_type", type.slug())));
        return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
    }

    @Transactional
    public Map<String, Object> decision(ActivityType type, String submissionId, Phase1DecisionRequest request, String label) {
        User user = currentUserService.requireCurrentUser();
        CncppSubmissionView sub = requireReadable(type, submissionId, user, true);
        if (sub.getDeletedAt() != null) {
            throw new GoneException("Soumission supprimée");
        }
        String reason = request.rejection_reason() != null ? request.rejection_reason() : request.reason();
        Optional<String> err = workflowService.decideSubmission(
                sub,
                user,
                request.status(),
                reason,
                request.rejection_parts(),
                type.entityType(),
                type.slug(),
                label);
        mapWorkflowError(err);
        sub.setUpdatedAt(Instant.now());
        Map<String, Object> decisionMeta = new LinkedHashMap<>();
        decisionMeta.put("activity_type", type.slug());
        if (sub.getRejectionReason() != null) {
            decisionMeta.put("rejection_reason", sub.getRejectionReason());
        }
        auditHelper.auditSubmissionDecision(
                user.getId(),
                type.entityType(),
                sub.getId(),
                request.status(),
                auditHelper.submissionAuditMeta(sub, decisionMeta));
        return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
    }

    @Transactional
    public Map<String, Object> publish(ActivityType type, String submissionId, Phase1PublishRequest request) {
        User user = currentUserService.requireCurrentUser();
        CncppSubmissionView sub = requireReadable(type, submissionId, user, true);
        if (sub.getDeletedAt() != null) {
            throw new GoneException("Soumission supprimée");
        }
        if (!workflowService.isPublishableActivity(type.slug())) {
            throw new ValidationException(
                    "La publication n'est disponible que pour interdépendances, parties prenantes et risques.");
        }
        boolean publish = request == null || request.publish() == null || Boolean.TRUE.equals(request.publish());
        Optional<String> err = workflowService.publishSubmission(sub, user, publish, type.entityType(), type.slug());
        mapWorkflowError(err);
        sub.setUpdatedAt(Instant.now());
        auditHelper.auditSubmission(
                user.getId(),
                CncppSubmissionWorkflowService.STATUS_PUBLISHED.equals(sub.getStatus()) ? "published" : "unpublished",
                type.entityType(),
                sub.getId(),
                auditHelper.submissionAuditMeta(sub, Map.of("activity_type", type.slug())));
        return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
    }

    @Transactional
    public Map<String, Object> delete(ActivityType type, String submissionId, String summary) {
        User user = currentUserService.requireCurrentUser();
        CncppSubmissionView sub = requireReadable(type, submissionId, user, true);
        if (!rbacService.canDeleteSubmission(user)) {
            throw new ForbiddenException("Seul l'administrateur peut supprimer une saisie.");
        }
        if (sub.getDeletedAt() != null) {
            return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
        }
        Map<String, Object> payload = new LinkedHashMap<>(sub.getPayload() == null ? Map.of() : sub.getPayload());
        SubmissionSerializationHelper.appendHistory(payload, "deleted", user, summary, null);
        payloadPersistService.persist(sub, payload);
        sub.setDeletedAt(Instant.now());
        sub.setUpdatedAt(Instant.now());
        auditHelper.auditSubmission(
                user.getId(), "archive", type.entityType(), sub.getId(),
                auditHelper.submissionAuditMeta(sub, Map.of("activity_type", type.slug())));
        if (type.entityType().startsWith("phase1:")) {
            return Map.of("ok", true, "publicId", type.publicId(sub.getId()));
        }
        return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
    }

    @Transactional
    public Map<String, Object> restore(ActivityType type, String submissionId, String summary) {
        User user = currentUserService.requireCurrentUser();
        CncppSubmissionView sub = requireReadable(type, submissionId, user, false);
        if (!rbacService.canRestoreSubmission(user, access(sub))) {
            throw new ForbiddenException();
        }
        if (sub.getDeletedAt() == null) {
            return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
        }
        Map<String, Object> payload = new LinkedHashMap<>(sub.getPayload() == null ? Map.of() : sub.getPayload());
        SubmissionSerializationHelper.appendHistory(payload, "restored", user, summary, null);
        payloadPersistService.persist(sub, payload);
        sub.setDeletedAt(null);
        sub.setUpdatedAt(Instant.now());
        auditHelper.auditSubmission(
                user.getId(), "restore", type.entityType(), sub.getId(),
                auditHelper.submissionAuditMeta(sub, Map.of("activity_type", type.slug())));
        return detail(type, entityStore.fetchWithPolitique(type, sub.getId()));
    }

    private CncppSubmissionView requireReadable(ActivityType type, String rawId, User user, boolean mustExistActive) {
        int id = SubmissionIdParser.parse(type, rawId);
        CncppSubmissionView sub =
                entityStore.find(type, id).orElseThrow(() -> new NotFoundException("Introuvable"));
        if (!rbacService.canReadSubmission(user, access(sub))) {
            throw new NotFoundException("Introuvable");
        }
        return sub;
    }

    private void mapWorkflowError(Optional<String> err) {
        if (err.isEmpty()) return;
        switch (err.get()) {
            case "forbidden" -> throw new ForbiddenException("Seuls les validateurs peuvent valider ou rejeter une saisie.");
            case "not_in_review" -> throw new ValidationException("Cette saisie n'est pas en attente de décision.");
            case "reason_required" -> throw new ValidationException("Le motif de rejet est obligatoire.");
            case "rejection_parts_required" -> throw new ValidationException(
                    "Indiquez la ou les parties rejetées : champ d'application et/ou mise en œuvre et gouvernance.");
            case "not_publishable" -> throw new ValidationException(
                    "La publication n'est disponible que pour interdépendances, parties prenantes et risques.");
            case "not_validated" -> throw new ValidationException("Seule une saisie validée peut être publiée sur le portail.");
            case "not_published" -> throw new ValidationException("Cette saisie n'est pas publiée.");
            default -> throw new ValidationException("Action impossible");
        }
    }

    private Map<String, Object> detail(ActivityType type, CncppSubmissionView sub) {
        return SubmissionSerializationHelper.detail(
                type, sub, resolveTitle(sub), workflowService.workflowFields(sub));
    }

    private String resolveTitle(CncppSubmissionView sub) {
        PolitiquePublique pol = sub.getRefPolitiquePublique();
        if (pol != null) {
            String t = PolitiqueMetaSupport.resolvedIntitule(pol.getPolicyMeta());
            if (!t.isBlank()) return t;
            if (pol.getReferentielTitle() != null && !pol.getReferentielTitle().isBlank()) {
                return pol.getReferentielTitle().strip();
            }
        }
        return "—";
    }

    private RbacService.SubmissionAccess access(CncppSubmissionView sub) {
        return new RbacService.SubmissionAccess(
                sub.getUserId(), sub.getDepartmentId(), sub.getStatus(), sub.getPolitiquePubliqueId());
    }

    private List<CncppSubmissionView> loadAll(ActivityType type) {
        return switch (type) {
            case INTERDEPENDANCES -> new ArrayList<>(interdependanceRepository.findAll());
            case PARTIES_PRENANTES -> new ArrayList<>(partiePrenanteRepository.findAll());
            case RISQUES -> new ArrayList<>(risqueRepository.findAll());
            case VALIDATION_CADRAGE -> new ArrayList<>(validationCadrageRepository.findAll());
            case PROBLEMATIQUES -> new ArrayList<>(problematiqueRepository.findAll());
            case EVALUATION_NOTE -> new ArrayList<>(evaluationNoteRepository.findAll());
            case FORMALISATION_EX_ANTE -> new ArrayList<>(formalisationRepository.findAll());
            case CHECKLIST_ADOPTION -> new ArrayList<>(checklistRepository.findAll());
        };
    }

    private Map<String, Object> buildPayload(ActivityType type, Map<String, Object> body) {
        if (type == ActivityType.EVALUATION_NOTE) {
            return evaluationNotePayloadService.mergeBody(body);
        }
        if (type.entityType().startsWith("phase1:")) {
            Map<String, Object> payload = phase1PayloadService.mergePayload(type.slug(), body);
            payload.remove("policyMeta");
            return payload;
        }
        Map<String, Object> payload = phase1PayloadService.emptyPayload("problematiques");
        if (body.get("contenu") instanceof Map<?, ?> cont) {
            payload.put("contenu", new LinkedHashMap<>((Map<String, Object>) cont));
        }
        payload.remove("policyMeta");
        return payload;
    }

    private Map<String, Object> toBody(Phase1SubmissionRequest request) {
        Map<String, Object> body = new LinkedHashMap<>();
        if (request.entries() != null) body.put("entries", request.entries());
        if (request.parties() != null) body.put("parties", request.parties());
        if (request.risques() != null) body.put("risques", request.risques());
        if (request.notesCadrage() != null) body.put("notesCadrage", request.notesCadrage());
        if (request.noteCadrage() != null) body.put("noteCadrage", request.noteCadrage());
        if (request.contenu() != null) body.put("contenu", request.contenu());
        if (request.vcdAddressedSections() != null) {
            body.put("vcdAddressedSections", request.vcdAddressedSections());
        }
        return body;
    }

    private String createdSummary(ActivityType type) {
        return switch (type) {
            case FORMALISATION_EX_ANTE -> "Formalisation créée et soumise pour revue.";
            case CHECKLIST_ADOPTION -> "Checklist créée et soumise pour revue.";
            default -> "Saisie créée et soumise pour revue.";
        };
    }
}

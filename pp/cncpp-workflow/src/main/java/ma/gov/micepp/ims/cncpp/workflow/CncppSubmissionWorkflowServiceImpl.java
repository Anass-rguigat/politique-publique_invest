package ma.gov.micepp.ims.cncpp.workflow;

import ma.gov.micepp.ims.domain.entity.AuditLog;
import ma.gov.micepp.ims.audit.repository.AuditLogRepository;
import ma.gov.micepp.ims.cncpp.common.CncppSubmissionView;
import ma.gov.micepp.ims.common.enums.RoleName;
import ma.gov.micepp.ims.common.security.RbacService;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.service.NotificationDispatchService;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
public class CncppSubmissionWorkflowServiceImpl implements CncppSubmissionWorkflowService {

    private static final Set<String> PUBLISHABLE_ACTIVITY_TYPES =
            Set.of("interdependances", "parties-prenantes", "risques");

    private static final List<String> VCD_CHAMP_APPLICATION_KEYS = List.of(
            "champApplication", "champSecteursTerritoiresPopulations", "champElementsExclus");
    private static final List<String> VCD_GOUVERNANCE_KEYS =
            List.of("pilotage", "coordination", "acteursAssocies", "budgetPrevisionnel");
    private static final List<List<String>> VCD_SECTION_KEY_GROUPS =
            List.of(VCD_CHAMP_APPLICATION_KEYS, VCD_GOUVERNANCE_KEYS);

    private static final DateTimeFormatter HISTORY_TS =
            DateTimeFormatter.ofPattern("dd/MM/yyyy, HH:mm").withZone(ZoneOffset.UTC);

    private final RbacService rbacService;
    private final NotificationDispatchService notificationService;

    public CncppSubmissionWorkflowServiceImpl(RbacService rbacService, NotificationDispatchService notificationService) {
        this.rbacService = rbacService;
        this.notificationService = notificationService;
    }

    @Override
    public boolean isPublishableActivity(String activityType) {
        return PUBLISHABLE_ACTIVITY_TYPES.contains(activityType);
    }

    @Override
    public boolean creatorMayWriteStatus(String status) {
        return STATUS_REJECTED.equals(status);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> firstNoteFromPayload(Map<String, Object> payload) {
        if (payload == null) {
            return Map.of();
        }
        Object rows = payload.get("notesCadrage");
        if (rows instanceof List<?> list && !list.isEmpty() && list.get(0) instanceof Map<?, ?> first) {
            return (Map<String, Object>) first;
        }
        Object note = payload.get("noteCadrage");
        if (note instanceof Map<?, ?> noteMap) {
            return (Map<String, Object>) noteMap;
        }
        return Map.of();
    }

    private boolean sectionEmpty(Map<String, Object> note, List<String> keys) {
        for (String k : keys) {
            if (!String.valueOf(note.getOrDefault(k, "")).trim().isEmpty()) {
                return false;
            }
        }
        return true;
    }

    @Override
    public boolean validationCadrageFirstFillAllowed(Map<String, Object> oldPayload, Map<String, Object> newPayload) {
        Map<String, Object> oldNote = firstNoteFromPayload(oldPayload);
        Map<String, Object> newNote = firstNoteFromPayload(newPayload);
        if (newNote.isEmpty()) {
            return false;
        }
        for (List<String> keys : VCD_SECTION_KEY_GROUPS) {
            if (sectionEmpty(oldNote, keys)) {
                continue;
            }
            for (String k : keys) {
                String oldVal = String.valueOf(oldNote.getOrDefault(k, "")).trim();
                String newVal = String.valueOf(newNote.getOrDefault(k, "")).trim();
                if (!oldVal.equals(newVal)) {
                    return false;
                }
            }
        }
        return true;
    }

    @Override
    public List<String> validationCadrageNewlyFilledSections(
            Map<String, Object> oldPayload, Map<String, Object> newPayload) {
        Map<String, Object> oldNote = firstNoteFromPayload(oldPayload);
        Map<String, Object> newNote = firstNoteFromPayload(newPayload);
        List<String> filled = new ArrayList<>();
        if (sectionEmpty(oldNote, VCD_CHAMP_APPLICATION_KEYS) && !sectionEmpty(newNote, VCD_CHAMP_APPLICATION_KEYS)) {
            filled.add("Champ d'application");
        }
        if (sectionEmpty(oldNote, VCD_GOUVERNANCE_KEYS) && !sectionEmpty(newNote, VCD_GOUVERNANCE_KEYS)) {
            filled.add("Mise en œuvre et gouvernance");
        }
        return filled;
    }

    @Override
    public String validationCadrageCreatedSummary(List<String> sectionLabels) {
        if (sectionLabels == null || sectionLabels.isEmpty()) {
            return "Saisie créée et soumise pour revue.";
        }
        if (sectionLabels.size() >= 2) {
            return "Création du champ d'application et de la mise en œuvre et gouvernance.";
        }
        String one = sectionLabels.get(0);
        if (one != null && one.toLowerCase().contains("champ")) {
            return "Création du champ d'application.";
        }
        return "Création de la mise en œuvre et gouvernance.";
    }

    @Override
    public void notifyValidatorsAfterVcdSectionFill(
            CncppSubmissionView sub, User actor, String entityType, List<String> sectionLabels) {
        if (sectionLabels == null || sectionLabels.isEmpty()) {
            return;
        }
        if (!(rbacService.isCreator(actor) && STATUS_IN_REVIEW.equals(sub.getStatus()))) {
            return;
        }
        if (sub.getDepartmentId() == null) {
            return;
        }
        notificationService.notifyValidatorsPendingReview(
                actor,
                sub.getDepartmentId(),
                entityType,
                sub.getId(),
                actor.getFullName() != null ? actor.getFullName() : actor.getUsername(),
                "Section(s) ajoutée(s) : " + String.join(", ", sectionLabels) + ".");
    }

    @Override
    public boolean creatorMayPatchValidationCadrage(CncppSubmissionView sub, Map<String, Object> newPayload) {
        if (STATUS_REJECTED.equals(sub.getStatus())) {
            List<String> parts = normalizeRejectionParts(readPartsList(sub.getPayload(), "rejection_parts"));
            if (parts.isEmpty()) {
                return true;
            }
            return onlyAllowedVcdSectionsChanged(sub.getPayload(), newPayload, parts);
        }
        if (!STATUS_IN_REVIEW.equals(sub.getStatus())) {
            return false;
        }
        return validationCadrageFirstFillAllowed(sub.getPayload(), newPayload);
    }

    @Override
    public void prepareValidationCadragePayloadAfterRejectedEdit(
            Map<String, Object> previousPayload,
            Map<String, Object> nextPayload,
            List<String> addressedSectionsFromClient) {
        List<String> parts = normalizeRejectionParts(readPartsList(previousPayload, "rejection_parts"));
        if (parts.isEmpty()) {
            return;
        }
        Map<String, Object> oldNote = firstNoteFromPayload(previousPayload);
        Map<String, Object> newNote = new LinkedHashMap<>(firstNoteFromPayload(nextPayload));
        if (!parts.contains(VCD_PART_CHAMP)) {
            for (String k : VCD_CHAMP_APPLICATION_KEYS) {
                newNote.put(k, oldNote.get(k));
            }
        }
        if (!parts.contains(VCD_PART_GOUVERNANCE)) {
            for (String k : VCD_GOUVERNANCE_KEYS) {
                newNote.put(k, oldNote.get(k));
            }
        }
        nextPayload.put("noteCadrage", newNote);
        nextPayload.put("notesCadrage", List.of(newNote));
        nextPayload.put("rejection_parts", parts);

        List<String> pending = normalizeRejectionParts(readPartsList(previousPayload, "rejection_parts_pending"));
        if (pending.isEmpty()) {
            pending = new ArrayList<>(parts);
        }
        // Une section n'est « corrigée » que si son contenu a réellement changé
        // (pas seulement parce que le client a déclaré vcdAddressedSections).
        LinkedHashSet<String> addressed = new LinkedHashSet<>();
        if (parts.contains(VCD_PART_CHAMP) && sectionChanged(oldNote, newNote, VCD_CHAMP_APPLICATION_KEYS)) {
            addressed.add(VCD_PART_CHAMP);
        }
        if (parts.contains(VCD_PART_GOUVERNANCE) && sectionChanged(oldNote, newNote, VCD_GOUVERNANCE_KEYS)) {
            addressed.add(VCD_PART_GOUVERNANCE);
        }
        List<String> claimed = normalizeRejectionParts(addressedSectionsFromClient);
        if (!claimed.isEmpty()) {
            addressed.removeIf(p -> !claimed.contains(p));
        }
        pending.removeIf(addressed::contains);
        nextPayload.put("rejection_parts_pending", pending);
    }

    @Override
    public boolean rejectionPartsFullyAddressed(Map<String, Object> payload) {
        List<String> parts = normalizeRejectionParts(readPartsList(payload, "rejection_parts"));
        if (parts.isEmpty()) {
            return true;
        }
        List<String> pending = normalizeRejectionParts(readPartsList(payload, "rejection_parts_pending"));
        return pending.isEmpty();
    }

    private boolean onlyAllowedVcdSectionsChanged(
            Map<String, Object> oldPayload, Map<String, Object> newPayload, List<String> allowedParts) {
        Map<String, Object> oldNote = firstNoteFromPayload(oldPayload);
        Map<String, Object> newNote = firstNoteFromPayload(newPayload);
        if (!allowedParts.contains(VCD_PART_CHAMP) && sectionChanged(oldNote, newNote, VCD_CHAMP_APPLICATION_KEYS)) {
            return false;
        }
        if (!allowedParts.contains(VCD_PART_GOUVERNANCE)
                && sectionChanged(oldNote, newNote, VCD_GOUVERNANCE_KEYS)) {
            return false;
        }
        return true;
    }

    private boolean sectionChanged(Map<String, Object> oldNote, Map<String, Object> newNote, List<String> keys) {
        for (String k : keys) {
            String oldVal = String.valueOf(oldNote.getOrDefault(k, "")).trim();
            String newVal = String.valueOf(newNote.getOrDefault(k, "")).trim();
            if (!oldVal.equals(newVal)) {
                return true;
            }
        }
        return false;
    }

    @SuppressWarnings("unchecked")
    private List<String> readPartsList(Map<String, Object> payload, String key) {
        if (payload == null) {
            return List.of();
        }
        Object raw = payload.get(key);
        if (!(raw instanceof List<?> list)) {
            return List.of();
        }
        List<String> out = new ArrayList<>();
        for (Object item : list) {
            if (item != null) {
                out.add(String.valueOf(item));
            }
        }
        return out;
    }

    private List<String> normalizeRejectionParts(List<String> raw) {
        LinkedHashSet<String> out = new LinkedHashSet<>();
        if (raw == null) {
            return new ArrayList<>();
        }
        for (String item : raw) {
            if (item == null) {
                continue;
            }
            String v = item.trim().toLowerCase();
            if ("champ".equals(v)
                    || "champ-application".equals(v)
                    || "champ_application".equals(v)
                    || "champApplication".equalsIgnoreCase(item.trim())) {
                out.add(VCD_PART_CHAMP);
            } else if ("gouvernance".equals(v)
                    || "mise-en-oeuvre".equals(v)
                    || "mise_en_oeuvre".equals(v)
                    || "governance".equals(v)) {
                out.add(VCD_PART_GOUVERNANCE);
            }
        }
        return new ArrayList<>(out);
    }

    private String rejectionPartsLabel(List<String> parts) {
        List<String> labels = new ArrayList<>();
        if (parts.contains(VCD_PART_CHAMP)) {
            labels.add("champ d'application");
        }
        if (parts.contains(VCD_PART_GOUVERNANCE)) {
            labels.add("mise en œuvre et gouvernance");
        }
        return String.join(" + ", labels);
    }

    private Map<String, Object> clearRejectionParts(Map<String, Object> payload) {
        Map<String, Object> next = deepCopy(payload);
        next.remove("rejection_parts");
        next.remove("rejection_parts_pending");
        return next;
    }

    private Map<String, Object> withRejectionParts(Map<String, Object> payload, List<String> parts) {
        Map<String, Object> next = deepCopy(payload);
        next.put("rejection_parts", parts);
        next.put("rejection_parts_pending", new ArrayList<>(parts));
        return next;
    }

    @Override
    public Map<String, Object> appendHistory(
            Map<String, Object> payload,
            String action,
            User user,
            String message,
            List<Map<String, Object>> changes) {
        Map<String, Object> next = deepCopy(payload);
        List<Map<String, Object>> hist = new ArrayList<>();
        Object existing = next.get("history");
        if (existing instanceof List<?> list) {
            for (Object item : list) {
                if (item instanceof Map<?, ?> map) {
                    hist.add(new LinkedHashMap<>((Map<String, Object>) map));
                }
            }
        }
        String deptName = user.getDepartment() != null ? user.getDepartment().getName() : "—";
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("id", "H-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10));
        entry.put("action", action);
        entry.put("actor", user.getFullName() != null ? user.getFullName() : user.getUsername());
        entry.put("actorDept", deptName);
        entry.put("timestamp", HISTORY_TS.format(Instant.now()));
        entry.put("summary", message);
        if (changes != null && !changes.isEmpty()) {
            entry.put("changes", changes);
        }
        hist.add(entry);
        next.put("history", hist);
        return next;
    }

    @Override
    public Optional<String> assertCreatorWriteAllowed(CncppSubmissionView sub, User actor) {
        if (rbacService.isAdmin(actor)) {
            return Optional.empty();
        }
        if (!rbacService.canWriteSubmission(actor, sub)) {
            return Optional.of("forbidden");
        }
        if (rbacService.isCreator(actor) && !creatorMayWriteStatus(sub.getStatus())) {
            return Optional.of("locked");
        }
        return Optional.empty();
    }

    @Override
    public void onSubmissionContentSaved(CncppSubmissionView sub, User actor, String entityType) {
        if (!(rbacService.isCreator(actor) && STATUS_REJECTED.equals(sub.getStatus()))) {
            return;
        }
        if (!rejectionPartsFullyAddressed(sub.getPayload())) {
            return;
        }
        sub.setStatus(STATUS_IN_REVIEW);
        sub.setRejectionReason(null);
        sub.setPayload(clearRejectionParts(sub.getPayload()));
        notificationService.resolvePendingNotificationsForRecipient(
                entityType, sub.getId(), actor.getId(), actor.getId());
        Integer departmentId =
                sub.getDepartmentId() != null ? sub.getDepartmentId() : actor.getDepartmentId();
        if (departmentId != null) {
            notificationService.notifyValidatorsPendingReview(
                    actor,
                    departmentId,
                    entityType,
                    sub.getId(),
                    actor.getFullName() != null ? actor.getFullName() : actor.getUsername(),
                    "Nouvelle version après rejet.");
        }
    }

    @Override
    public Optional<String> decideSubmission(
            CncppSubmissionView sub,
            User actor,
            String status,
            String rejectionReason,
            List<String> rejectionParts,
            String entityType,
            String activityType,
            String activityLabel) {
        if (!rbacService.canDecideSubmission(actor, sub)) {
            return Optional.of("forbidden");
        }
        if (!STATUS_IN_REVIEW.equals(sub.getStatus())) {
            return Optional.of("not_in_review");
        }

        if (STATUS_REJECTED.equals(status)) {
            String reason = rejectionReason != null ? rejectionReason.trim() : "";
            if (reason.isEmpty()) {
                return Optional.of("reason_required");
            }
            List<String> parts = normalizeRejectionParts(rejectionParts);
            boolean isVcd = "validation-cadrage".equals(activityType);
            if (isVcd && parts.isEmpty()) {
                return Optional.of("rejection_parts_required");
            }
            sub.setStatus(STATUS_REJECTED);
            String fullReason = reason;
            if (isVcd) {
                fullReason = reason + " [Partie(s) : " + rejectionPartsLabel(parts) + "]";
                sub.setPayload(withRejectionParts(sub.getPayload(), parts));
            }
            sub.setRejectionReason(fullReason);
            sub.setPayload(appendHistory(
                    sub.getPayload(),
                    "rejected",
                    actor,
                    "Saisie rejetée. Motif : " + fullReason,
                    null));
            notificationService.resolvePendingNotifications(entityType, sub.getId(), actor.getId());
            if (sub.getUserId() != null) {
                notificationService.notifyCreatorSubmissionDecision(
                        sub.getUserId(),
                        sub.getDepartmentId(),
                        entityType,
                        sub.getId(),
                        false,
                        fullReason,
                        actor,
                        activityLabel,
                        false);
            }
            return Optional.empty();
        }

        if (STATUS_VALIDATED.equals(status)) {
            sub.setStatus(STATUS_VALIDATED);
            sub.setRejectionReason(null);
            sub.setPayload(clearRejectionParts(appendHistory(
                    sub.getPayload(), "validated", actor, "Saisie validée.", null)));
            notificationService.resolvePendingNotifications(entityType, sub.getId(), actor.getId());
            notificationService.notifyAdminsSubmissionReadyToPublish(
                    entityType, sub.getId(), sub.getDepartmentId(), actor, activityLabel);
            return Optional.empty();
        }

        return Optional.of("invalid_status");
    }

    @Override
    public Optional<String> publishSubmission(
            CncppSubmissionView sub, User actor, boolean publish, String entityType, String activityType) {
        if (!isPublishableActivity(activityType)) {
            return Optional.of("not_publishable");
        }
        RbacService.SubmissionAccess access = toAccess(sub);
        if (!rbacService.canPublishCncppSubmission(actor, access, entityType)) {
            return Optional.of("forbidden");
        }

        if (publish) {
            if (!STATUS_VALIDATED.equals(sub.getStatus()) && !STATUS_PUBLISHED.equals(sub.getStatus())) {
                return Optional.of("not_validated");
            }
            sub.setStatus(STATUS_PUBLISHED);
            sub.setPublishedAt(Instant.now());
            sub.setPublishedByUserId(actor.getId());
            sub.setRejectionReason(null);
            sub.setPayload(appendHistory(
                    sub.getPayload(), "published", actor, "Publiée sur la plateforme publique.", null));
            notificationService.resolvePendingNotifications(entityType, sub.getId(), actor.getId());
            return Optional.empty();
        }

        if (!STATUS_PUBLISHED.equals(sub.getStatus())) {
            return Optional.of("not_published");
        }
        sub.setStatus(STATUS_VALIDATED);
        sub.setPublishedAt(null);
        sub.setPublishedByUserId(null);
        sub.setPayload(appendHistory(
                sub.getPayload(), "unpublished", actor, "Retirée de la plateforme publique.", null));
        return Optional.empty();
    }

    @Override
    public Map<String, Object> workflowFields(CncppSubmissionView sub) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("rejection_reason", sub.getRejectionReason());
        out.put("published_at", sub.getPublishedAt() != null ? sub.getPublishedAt().toString() : null);
        out.put("published_by_user_id", sub.getPublishedByUserId());
        out.put("is_published", STATUS_PUBLISHED.equals(sub.getStatus()));
        List<String> parts = normalizeRejectionParts(readPartsList(sub.getPayload(), "rejection_parts"));
        List<String> pending = normalizeRejectionParts(readPartsList(sub.getPayload(), "rejection_parts_pending"));
        out.put("rejection_parts", parts);
        out.put("rejection_parts_pending", pending);
        return out;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> deepCopy(Map<String, Object> payload) {
        if (payload == null) {
            return new HashMap<>();
        }
        return new LinkedHashMap<>(payload);
    }

    private RbacService.SubmissionAccess toAccess(CncppSubmissionView sub) {
        return new RbacService.SubmissionAccess(
                sub.getUserId(), sub.getDepartmentId(), sub.getStatus(), sub.getPolitiquePubliqueId());
    }
}

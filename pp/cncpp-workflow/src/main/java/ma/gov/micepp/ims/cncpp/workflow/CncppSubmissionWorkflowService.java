package ma.gov.micepp.ims.cncpp.workflow;

import ma.gov.micepp.ims.cncpp.common.CncppSubmissionView;
import ma.gov.micepp.ims.domain.entity.User;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface CncppSubmissionWorkflowService {

    String STATUS_IN_REVIEW = "in_review";
    String STATUS_REJECTED = "rejected";
    String STATUS_VALIDATED = "validated";
    String STATUS_PUBLISHED = "published";

    String VCD_PART_CHAMP = "champ";
    String VCD_PART_GOUVERNANCE = "gouvernance";

    boolean isPublishableActivity(String activityType);

    boolean creatorMayWriteStatus(String status);

    boolean validationCadrageFirstFillAllowed(Map<String, Object> oldPayload, Map<String, Object> newPayload);

    List<String> validationCadrageNewlyFilledSections(Map<String, Object> oldPayload, Map<String, Object> newPayload);

    String validationCadrageCreatedSummary(List<String> sectionLabels);

    void notifyValidatorsAfterVcdSectionFill(
            CncppSubmissionView sub, User actor, String entityType, List<String> sectionLabels);

    boolean creatorMayPatchValidationCadrage(CncppSubmissionView sub, Map<String, Object> newPayload);

    /** Conserve les valeurs des sections non rejetées et met à jour rejection_parts_pending. */
    void prepareValidationCadragePayloadAfterRejectedEdit(
            Map<String, Object> previousPayload,
            Map<String, Object> nextPayload,
            List<String> addressedSectionsFromClient);

    /** true si la saisie peut repasser en revue (pending vide ou hors VCD). */
    boolean rejectionPartsFullyAddressed(Map<String, Object> payload);

    Map<String, Object> appendHistory(
            Map<String, Object> payload, String action, User user, String message, List<Map<String, Object>> changes);

    Optional<String> assertCreatorWriteAllowed(CncppSubmissionView sub, User actor);

    void onSubmissionContentSaved(CncppSubmissionView sub, User actor, String entityType);

    Optional<String> decideSubmission(
            CncppSubmissionView sub,
            User actor,
            String status,
            String rejectionReason,
            List<String> rejectionParts,
            String entityType,
            String activityType,
            String activityLabel);

    Optional<String> publishSubmission(
            CncppSubmissionView sub, User actor, boolean publish, String entityType, String activityType);

    Map<String, Object> workflowFields(CncppSubmissionView sub);
}

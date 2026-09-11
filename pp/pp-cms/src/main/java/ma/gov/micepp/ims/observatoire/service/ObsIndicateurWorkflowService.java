package ma.gov.micepp.ims.observatoire.service;

import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;

public interface ObsIndicateurWorkflowService {
    Map<String, Object> workflowMeta(ObsPolicy policy);
    void applyOwnershipOnCreate(ObsPolicy policy, User actor, Map<String, Object> data);
    List<Integer> resolveMinistryIdsForActor(User actor, List<Integer> ministryIds);
    void submitForReview(ObsPolicy policy, User actor);
    void afterCreateNotify(ObsPolicy policy, User actor);
    void onContentSaved(ObsPolicy policy, User actor, Map<String, Object> data);
    void decide(ObsPolicy policy, User actor, String status, String rejectionReason);
    void publish(ObsPolicy policy, User actor, boolean publish);
    void assertCanWrite(ObsPolicy policy, User actor);
    void assertCanDelete(ObsPolicy policy, User actor);
    /** Staging PDF upload: creator/admin of the fiche, even while in_review. */
    void assertCanUploadDocument(ObsPolicy policy, User actor);
    String politiqueDisplayTitle(ma.gov.micepp.ims.domain.entity.PolitiquePublique pol);
}

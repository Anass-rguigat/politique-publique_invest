package ma.gov.micepp.ims.cncpp.phase1.service;

import java.util.Map;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1PublishRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;

public interface Phase1SubmissionService {

    Map<String, Object> validateRisquesPayload(Phase1SubmissionRequest request);

    Map<String, Object> list(String activityType, boolean archived);

    Map<String, Object> create(String activityType, Phase1SubmissionRequest request);

    Map<String, Object> get(String activityType, String submissionId);

    Map<String, Object> update(String activityType, String submissionId, Phase1SubmissionRequest request);

    Map<String, Object> decision(String activityType, String submissionId, Phase1DecisionRequest request);

    Map<String, Object> publish(String activityType, String submissionId, Phase1PublishRequest request);

    Map<String, Object> delete(String activityType, String submissionId);

    Map<String, Object> restore(String activityType, String submissionId);
}

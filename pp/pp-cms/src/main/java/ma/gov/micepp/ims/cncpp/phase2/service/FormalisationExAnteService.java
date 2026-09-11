package ma.gov.micepp.ims.cncpp.phase2.service;

import java.util.Map;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;

public interface FormalisationExAnteService {
    Map<String, Object> list(boolean archived);
    Map<String, Object> create(Phase1SubmissionRequest request);
    Map<String, Object> get(String submissionId);
    Map<String, Object> update(String submissionId, Phase1SubmissionRequest request);
    Map<String, Object> decision(String submissionId, Phase1DecisionRequest request);
    Map<String, Object> delete(String submissionId);
    Map<String, Object> restore(String submissionId);
}

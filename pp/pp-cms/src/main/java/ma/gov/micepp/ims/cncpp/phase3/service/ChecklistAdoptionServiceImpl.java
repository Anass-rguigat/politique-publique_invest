package ma.gov.micepp.ims.cncpp.phase3.service;

import java.util.Map;
import ma.gov.micepp.ims.cncpp.common.ActivityType;
import ma.gov.micepp.ims.cncpp.common.CncppSubmissionOrchestrator;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;
import org.springframework.stereotype.Service;

@Service
public class ChecklistAdoptionServiceImpl implements ChecklistAdoptionService {

    private final CncppSubmissionOrchestrator orchestrator;

    public ChecklistAdoptionServiceImpl(CncppSubmissionOrchestrator orchestrator) {
        this.orchestrator = orchestrator;
    }

    @Override
    public Map<String, Object> list(boolean archived) {
        return orchestrator.list(ActivityType.CHECKLIST_ADOPTION, archived);
    }

    @Override
    public Map<String, Object> create(Phase1SubmissionRequest request) {
        return orchestrator.create(ActivityType.CHECKLIST_ADOPTION, request, true, false);
    }

    @Override
    public Map<String, Object> get(String submissionId) {
        return orchestrator.get(ActivityType.CHECKLIST_ADOPTION, submissionId, true);
    }

    @Override
    public Map<String, Object> update(String submissionId, Phase1SubmissionRequest request) {
        return orchestrator.update(ActivityType.CHECKLIST_ADOPTION, submissionId, request, true, false);
    }

    @Override
    public Map<String, Object> decision(String submissionId, Phase1DecisionRequest request) {
        return orchestrator.decision(ActivityType.CHECKLIST_ADOPTION, submissionId, request, "Checklist adoption");
    }

    @Override
    public Map<String, Object> delete(String submissionId) {
        return orchestrator.delete(ActivityType.CHECKLIST_ADOPTION, submissionId, "Checklist supprimée.");
    }

    @Override
    public Map<String, Object> restore(String submissionId) {
        return orchestrator.restore(ActivityType.CHECKLIST_ADOPTION, submissionId, "Checklist restaurée.");
    }
}

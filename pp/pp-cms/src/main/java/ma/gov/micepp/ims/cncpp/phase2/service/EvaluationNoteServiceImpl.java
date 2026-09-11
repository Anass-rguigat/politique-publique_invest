package ma.gov.micepp.ims.cncpp.phase2.service;

import java.util.Map;
import ma.gov.micepp.ims.cncpp.common.ActivityType;
import ma.gov.micepp.ims.cncpp.common.CncppSubmissionOrchestrator;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;
import org.springframework.stereotype.Service;

@Service
public class EvaluationNoteServiceImpl implements EvaluationNoteService {

    private final CncppSubmissionOrchestrator orchestrator;

    public EvaluationNoteServiceImpl(CncppSubmissionOrchestrator orchestrator) {
        this.orchestrator = orchestrator;
    }

    @Override
    public Map<String, Object> list(boolean archived) {
        return orchestrator.list(ActivityType.EVALUATION_NOTE, archived);
    }

    @Override
    public Map<String, Object> create(Phase1SubmissionRequest request) {
        return orchestrator.create(ActivityType.EVALUATION_NOTE, request, false, false);
    }

    @Override
    public Map<String, Object> get(String submissionId) {
        return orchestrator.get(ActivityType.EVALUATION_NOTE, submissionId);
    }

    @Override
    public Map<String, Object> update(String submissionId, Phase1SubmissionRequest request) {
        return orchestrator.update(ActivityType.EVALUATION_NOTE, submissionId, request, false, false);
    }

    @Override
    public Map<String, Object> decision(String submissionId, Phase1DecisionRequest request) {
        return orchestrator.decision(ActivityType.EVALUATION_NOTE, submissionId, request, "Évaluation ex ante");
    }

    @Override
    public Map<String, Object> delete(String submissionId) {
        return orchestrator.delete(ActivityType.EVALUATION_NOTE, submissionId, "Saisie supprimée.");
    }

    @Override
    public Map<String, Object> restore(String submissionId) {
        return orchestrator.restore(ActivityType.EVALUATION_NOTE, submissionId, "Saisie restaurée.");
    }
}

package ma.gov.micepp.ims.cncpp.phase2.service;

import java.util.Map;
import ma.gov.micepp.ims.cncpp.common.ActivityType;
import ma.gov.micepp.ims.cncpp.common.CncppSubmissionOrchestrator;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;
import org.springframework.stereotype.Service;

@Service
public class FormalisationExAnteServiceImpl implements FormalisationExAnteService {

    private final CncppSubmissionOrchestrator orchestrator;

    public FormalisationExAnteServiceImpl(CncppSubmissionOrchestrator orchestrator) {
        this.orchestrator = orchestrator;
    }

    @Override
    public Map<String, Object> list(boolean archived) {
        return orchestrator.list(ActivityType.FORMALISATION_EX_ANTE, archived);
    }

    @Override
    public Map<String, Object> create(Phase1SubmissionRequest request) {
        return orchestrator.create(ActivityType.FORMALISATION_EX_ANTE, request, true, true);
    }

    @Override
    public Map<String, Object> get(String submissionId) {
        return orchestrator.get(ActivityType.FORMALISATION_EX_ANTE, submissionId, true);
    }

    @Override
    public Map<String, Object> update(String submissionId, Phase1SubmissionRequest request) {
        return orchestrator.update(ActivityType.FORMALISATION_EX_ANTE, submissionId, request, true, true);
    }

    @Override
    public Map<String, Object> decision(String submissionId, Phase1DecisionRequest request) {
        return orchestrator.decision(ActivityType.FORMALISATION_EX_ANTE, submissionId, request, "Formalisation ex ante");
    }

    @Override
    public Map<String, Object> delete(String submissionId) {
        return orchestrator.delete(ActivityType.FORMALISATION_EX_ANTE, submissionId, "Formalisation supprimée.");
    }

    @Override
    public Map<String, Object> restore(String submissionId) {
        return orchestrator.restore(ActivityType.FORMALISATION_EX_ANTE, submissionId, "Formalisation restaurée.");
    }
}

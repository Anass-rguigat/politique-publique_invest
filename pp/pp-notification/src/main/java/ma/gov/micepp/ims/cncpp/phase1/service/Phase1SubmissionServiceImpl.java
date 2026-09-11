package ma.gov.micepp.ims.cncpp.phase1.service;

import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.cncpp.common.ActivityType;
import ma.gov.micepp.ims.cncpp.common.CncppSubmissionOrchestrator;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1PublishRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;
import ma.gov.micepp.ims.cncpp.phase1.payload.Phase1PayloadService;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import org.springframework.stereotype.Service;

@Service
public class Phase1SubmissionServiceImpl implements Phase1SubmissionService {

    private final CncppSubmissionOrchestrator orchestrator;
    private final Phase1PayloadService phase1PayloadService;

    public Phase1SubmissionServiceImpl(
            CncppSubmissionOrchestrator orchestrator, Phase1PayloadService phase1PayloadService) {
        this.orchestrator = orchestrator;
        this.phase1PayloadService = phase1PayloadService;
    }

    @Override
    public Map<String, Object> validateRisquesPayload(Phase1SubmissionRequest request) {
        Map<String, Object> body = Map.of("risques", request.risques() == null ? List.of() : request.risques());
        Map<String, Object> payload = phase1PayloadService.mergePayload("risques", body);
        phase1PayloadService.ensureRisquesValid("risques", payload);
        return Map.of("ok", true);
    }

    @Override
    public Map<String, Object> list(String activityType, boolean archived) {
        ActivityType type = requirePhase1(activityType);
        return orchestrator.list(type, archived);
    }

    @Override
    public Map<String, Object> create(String activityType, Phase1SubmissionRequest request) {
        return orchestrator.create(requirePhase1(activityType), request, false, false);
    }

    @Override
    public Map<String, Object> get(String activityType, String submissionId) {
        return orchestrator.get(requirePhase1(activityType), submissionId);
    }

    @Override
    public Map<String, Object> update(String activityType, String submissionId, Phase1SubmissionRequest request) {
        return orchestrator.update(requirePhase1(activityType), submissionId, request, false, false);
    }

    @Override
    public Map<String, Object> decision(String activityType, String submissionId, Phase1DecisionRequest request) {
        ActivityType type = requirePhase1(activityType);
        return orchestrator.decision(type, submissionId, request, type.label());
    }

    @Override
    public Map<String, Object> publish(String activityType, String submissionId, Phase1PublishRequest request) {
        return orchestrator.publish(requirePhase1(activityType), submissionId, request);
    }

    @Override
    public Map<String, Object> delete(String activityType, String submissionId) {
        return orchestrator.delete(requirePhase1(activityType), submissionId, "Saisie supprimée.");
    }

    @Override
    public Map<String, Object> restore(String activityType, String submissionId) {
        return orchestrator.restore(requirePhase1(activityType), submissionId, "Saisie restaurée.");
    }

    private ActivityType requirePhase1(String slug) {
        ActivityType type = ActivityType.fromPhase1Slug(slug);
        if (type == null) {
            throw new NotFoundException("Type d'activité inconnu");
        }
        return type;
    }
}

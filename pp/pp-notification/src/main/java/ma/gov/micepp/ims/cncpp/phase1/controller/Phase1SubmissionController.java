package ma.gov.micepp.ims.cncpp.phase1.controller;

import java.util.Map;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1PublishRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;
import ma.gov.micepp.ims.cncpp.phase1.service.Phase1SubmissionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/phase1")
public class Phase1SubmissionController {

    private final Phase1SubmissionService phase1SubmissionService;

    public Phase1SubmissionController(Phase1SubmissionService phase1SubmissionService) {
        this.phase1SubmissionService = phase1SubmissionService;
    }

    @PostMapping("/risques/validate")
    public ResponseEntity<Map<String, Object>> validateRisques(@RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.ok(phase1SubmissionService.validateRisquesPayload(request));
    }

    @GetMapping("/{activityType}")
    public ResponseEntity<Map<String, Object>> list(
            @PathVariable String activityType, @RequestParam(defaultValue = "0") String archived) {
        return ResponseEntity.ok(phase1SubmissionService.list(activityType, isTruthy(archived)));
    }

    @PostMapping("/{activityType}")
    public ResponseEntity<Map<String, Object>> create(
            @PathVariable String activityType, @RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.status(201).body(phase1SubmissionService.create(activityType, request));
    }

    @GetMapping("/{activityType}/{submissionId}")
    public ResponseEntity<Map<String, Object>> get(
            @PathVariable String activityType, @PathVariable String submissionId) {
        return ResponseEntity.ok(phase1SubmissionService.get(activityType, submissionId));
    }

    @PatchMapping("/{activityType}/{submissionId}")
    public ResponseEntity<Map<String, Object>> update(
            @PathVariable String activityType,
            @PathVariable String submissionId,
            @RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.ok(phase1SubmissionService.update(activityType, submissionId, request));
    }

    @PostMapping("/{activityType}/{submissionId}/decision")
    public ResponseEntity<Map<String, Object>> decision(
            @PathVariable String activityType,
            @PathVariable String submissionId,
            @RequestBody Phase1DecisionRequest request) {
        return ResponseEntity.ok(phase1SubmissionService.decision(activityType, submissionId, request));
    }

    @PostMapping("/{activityType}/{submissionId}/publish")
    public ResponseEntity<Map<String, Object>> publish(
            @PathVariable String activityType,
            @PathVariable String submissionId,
            @RequestBody(required = false) Phase1PublishRequest request) {
        return ResponseEntity.ok(phase1SubmissionService.publish(activityType, submissionId, request));
    }

    @DeleteMapping("/{activityType}/{submissionId}")
    public ResponseEntity<Map<String, Object>> delete(
            @PathVariable String activityType, @PathVariable String submissionId) {
        return ResponseEntity.ok(phase1SubmissionService.delete(activityType, submissionId));
    }

    @PostMapping("/{activityType}/{submissionId}/restore")
    public ResponseEntity<Map<String, Object>> restore(
            @PathVariable String activityType, @PathVariable String submissionId) {
        return ResponseEntity.ok(phase1SubmissionService.restore(activityType, submissionId));
    }

    private boolean isTruthy(String value) {
        if (value == null) {
            return false;
        }
        String v = value.toLowerCase();
        return "1".equals(v) || "true".equals(v) || "yes".equals(v);
    }
}

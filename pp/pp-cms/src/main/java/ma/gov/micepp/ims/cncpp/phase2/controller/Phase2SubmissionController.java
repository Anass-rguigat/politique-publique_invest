package ma.gov.micepp.ims.cncpp.phase2.controller;

import java.util.Map;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;
import ma.gov.micepp.ims.cncpp.phase2.service.EvaluationNoteService;
import ma.gov.micepp.ims.cncpp.phase2.service.FormalisationExAnteService;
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
@RequestMapping("/api/phase2")
public class Phase2SubmissionController {

    private final EvaluationNoteService evaluationNoteService;
    private final FormalisationExAnteService formalisationExAnteService;

    public Phase2SubmissionController(
            EvaluationNoteService evaluationNoteService, FormalisationExAnteService formalisationExAnteService) {
        this.evaluationNoteService = evaluationNoteService;
        this.formalisationExAnteService = formalisationExAnteService;
    }

    @GetMapping("/evaluation-note")
    public ResponseEntity<Map<String, Object>> listEvaluationNotes(@RequestParam(defaultValue = "0") String archived) {
        return ResponseEntity.ok(evaluationNoteService.list(isTruthy(archived)));
    }

    @PostMapping("/evaluation-note")
    public ResponseEntity<Map<String, Object>> createEvaluationNote(@RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.status(201).body(evaluationNoteService.create(request));
    }

    @GetMapping("/evaluation-note/{submissionId}")
    public ResponseEntity<Map<String, Object>> getEvaluationNote(@PathVariable String submissionId) {
        return ResponseEntity.ok(evaluationNoteService.get(submissionId));
    }

    @PatchMapping("/evaluation-note/{submissionId}")
    public ResponseEntity<Map<String, Object>> updateEvaluationNote(
            @PathVariable String submissionId, @RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.ok(evaluationNoteService.update(submissionId, request));
    }

    @PostMapping("/evaluation-note/{submissionId}/decision")
    public ResponseEntity<Map<String, Object>> decisionEvaluationNote(
            @PathVariable String submissionId, @RequestBody Phase1DecisionRequest request) {
        return ResponseEntity.ok(evaluationNoteService.decision(submissionId, request));
    }

    @DeleteMapping("/evaluation-note/{submissionId}")
    public ResponseEntity<Map<String, Object>> deleteEvaluationNote(@PathVariable String submissionId) {
        return ResponseEntity.ok(evaluationNoteService.delete(submissionId));
    }

    @PostMapping("/evaluation-note/{submissionId}/restore")
    public ResponseEntity<Map<String, Object>> restoreEvaluationNote(@PathVariable String submissionId) {
        return ResponseEntity.ok(evaluationNoteService.restore(submissionId));
    }

    @GetMapping("/formalisation-ex-ante")
    public ResponseEntity<Map<String, Object>> listFormalisation(@RequestParam(defaultValue = "0") String archived) {
        return ResponseEntity.ok(formalisationExAnteService.list(isTruthy(archived)));
    }

    @PostMapping("/formalisation-ex-ante")
    public ResponseEntity<Map<String, Object>> createFormalisation(@RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.status(201).body(formalisationExAnteService.create(request));
    }

    @GetMapping("/formalisation-ex-ante/{submissionId}")
    public ResponseEntity<Map<String, Object>> getFormalisation(@PathVariable String submissionId) {
        return ResponseEntity.ok(formalisationExAnteService.get(submissionId));
    }

    @PatchMapping("/formalisation-ex-ante/{submissionId}")
    public ResponseEntity<Map<String, Object>> updateFormalisation(
            @PathVariable String submissionId, @RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.ok(formalisationExAnteService.update(submissionId, request));
    }

    @PostMapping("/formalisation-ex-ante/{submissionId}/decision")
    public ResponseEntity<Map<String, Object>> decisionFormalisation(
            @PathVariable String submissionId, @RequestBody Phase1DecisionRequest request) {
        return ResponseEntity.ok(formalisationExAnteService.decision(submissionId, request));
    }

    @DeleteMapping("/formalisation-ex-ante/{submissionId}")
    public ResponseEntity<Map<String, Object>> deleteFormalisation(@PathVariable String submissionId) {
        return ResponseEntity.ok(formalisationExAnteService.delete(submissionId));
    }

    @PostMapping("/formalisation-ex-ante/{submissionId}/restore")
    public ResponseEntity<Map<String, Object>> restoreFormalisation(@PathVariable String submissionId) {
        return ResponseEntity.ok(formalisationExAnteService.restore(submissionId));
    }

    private boolean isTruthy(String value) {
        if (value == null) {
            return false;
        }
        String v = value.toLowerCase();
        return "1".equals(v) || "true".equals(v) || "yes".equals(v);
    }
}

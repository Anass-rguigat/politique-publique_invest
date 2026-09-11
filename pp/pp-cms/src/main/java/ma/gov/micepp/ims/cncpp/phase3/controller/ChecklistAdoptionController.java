package ma.gov.micepp.ims.cncpp.phase3.controller;

import java.util.Map;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1DecisionRequest;
import ma.gov.micepp.ims.cncpp.phase1.dto.Phase1SubmissionRequest;
import ma.gov.micepp.ims.cncpp.phase3.service.ChecklistAdoptionService;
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
@RequestMapping("/api/phase3")
public class ChecklistAdoptionController {

    private final ChecklistAdoptionService checklistAdoptionService;

    public ChecklistAdoptionController(ChecklistAdoptionService checklistAdoptionService) {
        this.checklistAdoptionService = checklistAdoptionService;
    }

    @GetMapping("/checklist-adoption")
    public ResponseEntity<Map<String, Object>> list(@RequestParam(defaultValue = "0") String archived) {
        return ResponseEntity.ok(checklistAdoptionService.list(isTruthy(archived)));
    }

    @PostMapping("/checklist-adoption")
    public ResponseEntity<Map<String, Object>> create(@RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.status(201).body(checklistAdoptionService.create(request));
    }

    @GetMapping("/checklist-adoption/{submissionId}")
    public ResponseEntity<Map<String, Object>> get(@PathVariable String submissionId) {
        return ResponseEntity.ok(checklistAdoptionService.get(submissionId));
    }

    @PatchMapping("/checklist-adoption/{submissionId}")
    public ResponseEntity<Map<String, Object>> update(
            @PathVariable String submissionId, @RequestBody Phase1SubmissionRequest request) {
        return ResponseEntity.ok(checklistAdoptionService.update(submissionId, request));
    }

    @PostMapping("/checklist-adoption/{submissionId}/decision")
    public ResponseEntity<Map<String, Object>> decision(
            @PathVariable String submissionId, @RequestBody Phase1DecisionRequest request) {
        return ResponseEntity.ok(checklistAdoptionService.decision(submissionId, request));
    }

    @DeleteMapping("/checklist-adoption/{submissionId}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable String submissionId) {
        return ResponseEntity.ok(checklistAdoptionService.delete(submissionId));
    }

    @PostMapping("/checklist-adoption/{submissionId}/restore")
    public ResponseEntity<Map<String, Object>> restore(@PathVariable String submissionId) {
        return ResponseEntity.ok(checklistAdoptionService.restore(submissionId));
    }

    private boolean isTruthy(String value) {
        if (value == null) {
            return false;
        }
        String v = value.toLowerCase();
        return "1".equals(v) || "true".equals(v) || "yes".equals(v);
    }
}

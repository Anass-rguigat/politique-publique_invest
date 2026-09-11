package ma.gov.invest.pfe.parcours.admin.controller;

import ma.gov.invest.pfe.parcours.admin.service.AdminScenarioService;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioDetailResponse;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioListItem;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioStepUpsertRequest;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioUpsertRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/parcours/scenarios")
@PreAuthorize("hasRole('ADMIN')")
public class AdminScenarioController {

    private final AdminScenarioService scenarioService;

    public AdminScenarioController(AdminScenarioService scenarioService) {
        this.scenarioService = scenarioService;
    }

    @GetMapping
    public Page<ScenarioListItem> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long sectorId,
            @RequestParam(required = false) Long landTypeId,
            @RequestParam(required = false) Long nationalityId,
            @PageableDefault(size = 20, sort = "excelCode") Pageable pageable) {
        return scenarioService.search(q, sectorId, landTypeId, nationalityId, pageable);
    }

    @GetMapping("/{id}")
    public ScenarioDetailResponse get(@PathVariable Long id) {
        return scenarioService.get(id);
    }

    @PostMapping
    public ScenarioDetailResponse create(@Valid @RequestBody ScenarioUpsertRequest request) {
        return scenarioService.create(request);
    }

    @PutMapping("/{id}")
    public ScenarioDetailResponse update(@PathVariable Long id, @Valid @RequestBody ScenarioUpsertRequest request) {
        return scenarioService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        scenarioService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/steps")
    public ScenarioDetailResponse addStep(
            @PathVariable Long id, @Valid @RequestBody ScenarioStepUpsertRequest request) {
        return scenarioService.addStep(id, request);
    }

    @PutMapping("/{id}/steps/{stepId}")
    public ScenarioDetailResponse updateStep(
            @PathVariable Long id,
            @PathVariable Long stepId,
            @Valid @RequestBody ScenarioStepUpsertRequest request) {
        return scenarioService.updateStep(id, stepId, request);
    }

    @DeleteMapping("/{id}/steps/{stepId}")
    public ScenarioDetailResponse deleteStep(@PathVariable Long id, @PathVariable Long stepId) {
        return scenarioService.deleteStep(id, stepId);
    }
}

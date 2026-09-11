package ma.gov.micepp.ims.politique.controller;

import ma.gov.micepp.ims.politique.dto.PolitiqueEnsureRequest;
import ma.gov.micepp.ims.politique.dto.PolitiquePatchRequest;
import ma.gov.micepp.ims.politique.dto.ValidatePolicyMetaRequest;
import ma.gov.micepp.ims.politique.service.PolitiquePubliqueService;
import org.springframework.http.HttpStatus;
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
@RequestMapping("/api/phase1/politiques-publiques")
public class PolitiquePubliqueController {

    private final PolitiquePubliqueService politiquePubliqueService;

    public PolitiquePubliqueController(PolitiquePubliqueService politiquePubliqueService) {
        this.politiquePubliqueService = politiquePubliqueService;
    }

    @GetMapping
    public ResponseEntity<?> list(@RequestParam(defaultValue = "0") String archived) {
        return ResponseEntity.ok(politiquePubliqueService.list(isTruthy(archived)));
    }

    @GetMapping("/{politiqueId}")
    public ResponseEntity<?> get(
            @PathVariable int politiqueId, @RequestParam(name = "archived_ok", defaultValue = "0") String archivedOk) {
        return ResponseEntity.ok(politiquePubliqueService.getById(politiqueId, isTruthy(archivedOk)));
    }

    @GetMapping("/{politiqueId}/archive-eligibility")
    public ResponseEntity<?> archiveEligibility(@PathVariable int politiqueId) {
        return ResponseEntity.ok(politiquePubliqueService.archiveEligibility(politiqueId));
    }

    @PatchMapping("/{politiqueId}")
    public ResponseEntity<?> patch(@PathVariable int politiqueId, @RequestBody PolitiquePatchRequest request) {
        return ResponseEntity.ok(politiquePubliqueService.patch(politiqueId, request));
    }

    @DeleteMapping("/{politiqueId}")
    public ResponseEntity<?> delete(@PathVariable int politiqueId) {
        return ResponseEntity.ok(politiquePubliqueService.delete(politiqueId));
    }

    @PostMapping("/{politiqueId}/restore")
    public ResponseEntity<?> restore(@PathVariable int politiqueId) {
        return ResponseEntity.ok(politiquePubliqueService.restore(politiqueId));
    }

    @PostMapping("/validate-policy-meta")
    public ResponseEntity<?> validatePolicyMeta(@RequestBody ValidatePolicyMetaRequest request) {
        return ResponseEntity.ok(politiquePubliqueService.validatePolicyMeta(request));
    }

    @PostMapping("/ensure")
    public ResponseEntity<?> ensure(@RequestBody PolitiqueEnsureRequest request) {
        var body = politiquePubliqueService.ensure(request);
        HttpStatus status = body.containsKey("_httpStatus") && "201".equals(String.valueOf(body.get("_httpStatus")))
                ? HttpStatus.CREATED
                : HttpStatus.OK;
        body.remove("_httpStatus");
        return ResponseEntity.status(status).body(body);
    }

    @GetMapping("/{politiqueId}/cadrage-context")
    public ResponseEntity<?> cadrageContext(@PathVariable int politiqueId) {
        return ResponseEntity.ok(politiquePubliqueService.cadrageContext(politiqueId));
    }

    private boolean isTruthy(String value) {
        if (value == null) {
            return false;
        }
        String v = value.toLowerCase();
        return "1".equals(v) || "true".equals(v) || "yes".equals(v);
    }
}

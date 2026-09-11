package ma.gov.micepp.ims.observatoire.publicapi;

import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.observatoire.service.ObsObservatoireService;
import ma.gov.micepp.ims.observatoire.service.ObsStorageService;
import ma.gov.micepp.ims.observatoire.support.ObsHttpCache;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/obs/public")
public class ObsPublicController {

    private final ObsObservatoireService observatoireService;
    private final ObsStorageService storageService;

    public ObsPublicController(ObsObservatoireService observatoireService, ObsStorageService storageService) {
        this.observatoireService = observatoireService;
        this.storageService = storageService;
    }

    @GetMapping("/navigation")
    public ResponseEntity<Map<String, Object>> navigation() {
        return ObsHttpCache.cached120(observatoireService.buildNavigation());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ObsHttpCache.cached120(observatoireService.buildPortalStats());
    }

    @GetMapping("/domains")
    public ResponseEntity<Map<String, Object>> domains() {
        return ObsHttpCache.cached120(observatoireService.buildPortalDomains());
    }

    @GetMapping("/policies/preview")
    public ResponseEntity<Map<String, Object>> policiesPreview() {
        return ObsHttpCache.cached120(observatoireService.buildPortalPoliciesPreview());
    }

    @GetMapping("/news")
    public ResponseEntity<Map<String, Object>> news() {
        return ObsHttpCache.noStore(observatoireService.listPublicNews());
    }

    @GetMapping("/news/{itemId}/image")
    public ResponseEntity<Resource> newsImage(@PathVariable Integer itemId) {
        Resource resource = observatoireService.resolveNewsImage(itemId);
        String filename = resource.getFilename();
        MediaType type = MediaType.parseMediaType(storageService.mimeForPath(filename));
        return ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CACHE_CONTROL, "no-store, no-cache, must-revalidate")
                .header(HttpHeaders.PRAGMA, "no-cache")
                .body(resource);
    }

    @GetMapping("/news/{itemId}/document")
    public ResponseEntity<Resource> newsDocument(@PathVariable Integer itemId) {
        Resource resource = observatoireService.resolveNewsDocument(itemId);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CACHE_CONTROL, "no-store, no-cache, must-revalidate")
                .header(HttpHeaders.PRAGMA, "no-cache")
                .body(resource);
    }

    @GetMapping("/reference-years")
    public ResponseEntity<List<Map<String, Object>>> referenceYears() {
        return ResponseEntity.ok(observatoireService.listReferenceYears());
    }

    @GetMapping("/regions")
    public ResponseEntity<List<Map<String, Object>>> regions() {
        return ResponseEntity.ok(observatoireService.listRegions());
    }

    @GetMapping("/cartography")
    public ResponseEntity<Map<String, Object>> cartography() {
        return ObsHttpCache.noStore(observatoireService.buildCartographyPayload());
    }

    @GetMapping("/interdependences")
    public ResponseEntity<Map<String, Object>> interdependencesNav() {
        return ObsHttpCache.noStore(observatoireService.buildInterdependenceNavigation());
    }

    @GetMapping("/interdependences/policies/{policyKey}")
    public ResponseEntity<Map<String, Object>> interdependencesMatrix(@PathVariable String policyKey) {
        Map<String, Object> payload = observatoireService.buildInterdependenceMatrix(policyKey);
        if (payload == null) {
            return ResponseEntity.notFound().build();
        }
        return ObsHttpCache.noStore(payload);
    }

    @GetMapping("/stakeholders")
    public ResponseEntity<Map<String, Object>> stakeholdersNav() {
        return ObsHttpCache.noStore(observatoireService.buildStakeholderNavigation());
    }

    @GetMapping("/stakeholders/policies/{policyKey}")
    public ResponseEntity<Map<String, Object>> stakeholdersMatrix(@PathVariable String policyKey) {
        Map<String, Object> payload = observatoireService.buildStakeholderMatrix(policyKey);
        if (payload == null) {
            return ResponseEntity.notFound().build();
        }
        return ObsHttpCache.noStore(payload);
    }

    @GetMapping("/risks")
    public ResponseEntity<Map<String, Object>> risksNav() {
        return ObsHttpCache.noStore(observatoireService.buildRiskNavigation());
    }

    @GetMapping("/risks/policies/{policyKey}")
    public ResponseEntity<Map<String, Object>> risksMatrix(@PathVariable String policyKey) {
        Map<String, Object> payload = observatoireService.buildRiskMatrix(policyKey);
        if (payload == null) {
            return ResponseEntity.notFound().build();
        }
        return ObsHttpCache.noStore(payload);
    }

    @GetMapping("/policies/{slug}")
    public ResponseEntity<Map<String, Object>> policy(@PathVariable String slug, @RequestParam(required = false) Integer year) {
        Map<String, Object> bundle = observatoireService.getPublicPolicyBundle(slug, year);
        if (bundle == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(bundle);
    }

    @GetMapping("/page-content")
    public ResponseEntity<Map<String, Object>> pageContentAll() {
        return ObsHttpCache.noStore(observatoireService.getAllPageContent());
    }

    @GetMapping("/page-content/{pageKey}")
    public ResponseEntity<Map<String, Object>> pageContentOne(@PathVariable String pageKey) {
        return ObsHttpCache.noStore(observatoireService.getPageContent(pageKey));
    }

    @GetMapping("/page-content/asset")
    public ResponseEntity<Resource> pageContentAsset(@RequestParam String path) {
        Resource resource = observatoireService.resolvePortalAsset(path);
        MediaType type = MediaType.parseMediaType(storageService.mimeForPath(path));
        return ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=3600")
                .body(resource);
    }

    @GetMapping("/documents/{documentId}/file")
    public ResponseEntity<Resource> policyDocument(@PathVariable Integer documentId) {
        Resource resource = observatoireService.resolvePolicyDocumentFile(documentId);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CACHE_CONTROL, "no-store, no-cache, must-revalidate")
                .header(HttpHeaders.PRAGMA, "no-cache")
                .body(resource);
    }
}

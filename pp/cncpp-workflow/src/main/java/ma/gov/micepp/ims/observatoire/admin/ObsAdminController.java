package ma.gov.micepp.ims.observatoire.admin;

import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.observatoire.service.ObsObservatoireService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/obs/admin")
public class ObsAdminController {

    private final ObsObservatoireService service;
    private final SecurityUtils securityUtils;

    public ObsAdminController(ObsObservatoireService service, SecurityUtils securityUtils) {
        this.service = service;
        this.securityUtils = securityUtils;
    }

    private User actor() {
        User user = securityUtils.currentUser();
        securityUtils.assertActiveActor(user);
        return user;
    }

    @PostMapping("/seed/pne-demo")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> seed() {
        return service.seedPlatformDemo(actor());
    }

    @GetMapping("/domains")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public List<Map<String, Object>> listDomains() {
        return service.listAdminDomains(actor());
    }

    @PostMapping("/domains")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public ResponseEntity<Map<String, Object>> createDomain(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createDomain(actor(), body));
    }

    @GetMapping("/domains/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public Map<String, Object> getDomain(@PathVariable Integer id) {
        return service.getDomain(actor(), id);
    }

    @PatchMapping("/domains/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public Map<String, Object> patchDomain(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.updateDomain(actor(), id, body);
    }

    @DeleteMapping("/domains/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public Map<String, Object> deleteDomain(@PathVariable Integer id) {
        return service.deleteDomain(actor(), id);
    }

    @GetMapping("/ministries")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public List<Map<String, Object>> ministries() {
        return service.listMinistries();
    }

    @GetMapping("/ministries/mine")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public Map<String, Object> ministryMine() {
        return service.ministryForActor(actor());
    }

    @PostMapping("/ministries")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Map<String, Object>> createMinistry(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createMinistry(actor(), body));
    }

    @GetMapping("/ministries/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> getMinistry(@PathVariable Integer id) {
        return service.getMinistry(id);
    }

    @PatchMapping("/ministries/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> patchMinistry(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.updateMinistry(actor(), id, body);
    }

    @DeleteMapping("/ministries/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> deleteMinistry(@PathVariable Integer id) {
        return service.deleteMinistry(actor(), id);
    }

    @GetMapping("/policies")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public List<Map<String, Object>> policies(
            @RequestParam(required = false) Integer domain_id, @RequestParam(required = false) Integer ministry_id) {
        return service.listPolicies(actor(), domain_id, ministry_id);
    }

    @GetMapping("/policies/available-politiques")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR')")
    public Map<String, Object> availablePolitiques(
            @RequestParam(name = "exclude_policy_id", required = false) Integer excludePolicyId) {
        return service.listAvailablePolitiques(actor(), excludePolicyId);
    }

    @GetMapping("/policies/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public Map<String, Object> getPolicy(
            @PathVariable Integer id, @RequestParam(name = "regional_year_id", required = false) Integer regionalYearId) {
        return service.getPolicy(actor(), id, regionalYearId);
    }

    @GetMapping("/policies/{id}/preview")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public Map<String, Object> previewPolicy(@PathVariable Integer id, @RequestParam(required = false) Integer year) {
        return service.previewPolicy(actor(), id, year);
    }

    @GetMapping("/policies/{id}/history")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public Map<String, Object> history(@PathVariable Integer id) {
        return service.policyHistory(actor(), id);
    }

    @PostMapping("/policies")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR')")
    public ResponseEntity<Map<String, Object>> createPolicy(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createPolicy(actor(), body));
    }

    @PutMapping("/policies/{id}/content")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR')")
    public Map<String, Object> putContent(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.savePolicyContent(actor(), id, body);
    }

    @PostMapping("/policies/{id}/documents/upload")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR')")
    public ResponseEntity<Map<String, Object>> uploadDoc(@PathVariable Integer id, @RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.uploadPolicyDocument(actor(), id, file));
    }

    @PostMapping("/policies/{id}/acknowledge-rejection")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR')")
    public Map<String, Object> ackRejection(@PathVariable Integer id) {
        return service.acknowledgeRejection(actor(), id);
    }

    @PostMapping("/policies/{id}/submit")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR')")
    public Map<String, Object> submit(@PathVariable Integer id) {
        return service.submitPolicy(actor(), id);
    }

    @PostMapping("/policies/{id}/decision")
    @PreAuthorize("hasAnyAuthority('ADMIN','VALIDATOR')")
    public Map<String, Object> decision(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.decidePolicy(actor(), id, body);
    }

    @PostMapping("/policies/{id}/publish")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> publish(@PathVariable Integer id, @RequestBody(required = false) Map<String, Object> body) {
        return service.publishPolicy(actor(), id, body == null ? Map.of() : body);
    }

    @PatchMapping("/policies/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR')")
    public Map<String, Object> patchPolicy(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.patchPolicy(actor(), id, body);
    }

    @DeleteMapping("/policies/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR')")
    public Map<String, Object> deletePolicy(@PathVariable Integer id) {
        return service.deletePolicy(actor(), id);
    }

    @GetMapping("/reference-years")
    @PreAuthorize("hasAnyAuthority('ADMIN','CREATOR','VALIDATOR')")
    public List<Map<String, Object>> refYears() {
        return service.listAdminReferenceYears();
    }

    @GetMapping("/reference-years/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> getRefYear(@PathVariable Integer id) {
        return service.getReferenceYear(id);
    }

    @PostMapping("/reference-years")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Map<String, Object>> createRefYear(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createReferenceYear(actor(), body));
    }

    @PatchMapping("/reference-years/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> patchRefYear(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.updateReferenceYear(actor(), id, body);
    }

    @DeleteMapping("/reference-years/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> deleteRefYear(@PathVariable Integer id) {
        return service.deleteReferenceYear(actor(), id);
    }

    @GetMapping("/portal-news")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> portalNews() {
        return service.listPortalNewsAdmin();
    }

    @GetMapping("/portal-news/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> portalNewsOne(@PathVariable Integer id) {
        return service.getPortalNewsAdmin(id);
    }

    @PostMapping(value = "/portal-news", consumes = "multipart/form-data")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Map<String, Object>> createNews(
            @RequestParam Map<String, String> form,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "document", required = false) MultipartFile document) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createPortalNews(actor(), form, image, document));
    }

    @PatchMapping(value = "/portal-news/{id}", consumes = "multipart/form-data")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> patchNews(
            @PathVariable Integer id,
            @RequestParam Map<String, String> form,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "document", required = false) MultipartFile document,
            @RequestParam(value = "clear_document", required = false, defaultValue = "0") String clearDocument) {
        return service.updatePortalNews(actor(), id, form, image, document, "1".equals(clearDocument));
    }

    @DeleteMapping("/portal-news/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> deleteNews(@PathVariable Integer id) {
        return service.deletePortalNews(actor(), id);
    }

    @GetMapping("/page-content")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> pageCatalog() {
        return service.adminPageContentCatalog();
    }

    @GetMapping("/page-content/{pageKey}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> pageGet(@PathVariable String pageKey) {
        return service.adminPageContentGet(pageKey);
    }

    @PutMapping("/page-content/{pageKey}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> pagePut(@PathVariable String pageKey, @RequestBody Map<String, Object> body) {
        return service.adminPageContentPut(actor(), pageKey, body);
    }

    @PostMapping("/page-content/{pageKey}/assets/{assetKey}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> pageAsset(
            @PathVariable String pageKey, @PathVariable String assetKey, @RequestParam("file") MultipartFile file) {
        return service.adminPageContentUploadAsset(actor(), pageKey, assetKey, file);
    }

    @GetMapping("/cartography/domains")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> cartoDomains() {
        return service.listCartographyDomainsAdmin();
    }

    @GetMapping("/cartography/domains/available")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> cartoAvailable() {
        return service.listCartographyAvailableDomains();
    }

    @PostMapping("/cartography/domains")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Map<String, Object>> cartoCreate(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createCartographyDomain(actor(), body));
    }

    @GetMapping("/cartography/domains/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> cartoGet(@PathVariable Integer id) {
        return service.getCartographyDomain(id);
    }

    @PatchMapping("/cartography/domains/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> cartoPatch(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.updateCartographyDomain(actor(), id, body);
    }

    @DeleteMapping("/cartography/domains/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> cartoDelete(@PathVariable Integer id) {
        return service.deleteCartographyDomain(actor(), id);
    }

    @GetMapping("/interdependences/policies")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> interPolicies() {
        return service.listInterdependencePoliciesAdmin();
    }

    @GetMapping("/interdependences/domains/{domainId}/policies/available")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> interAvailable(@PathVariable Integer domainId) {
        return service.listInterdependenceAvailablePolicies(domainId);
    }

    @PostMapping("/interdependences/policies")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Map<String, Object>> interCreate(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createInterdependencePolicy(actor(), body));
    }

    @GetMapping("/interdependences/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> interGet(@PathVariable Integer id) {
        return service.getInterdependencePolicy(id);
    }

    @PatchMapping("/interdependences/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> interPatch(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.updateInterdependencePolicy(actor(), id, body);
    }

    @DeleteMapping("/interdependences/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> interDelete(@PathVariable Integer id) {
        return service.deleteInterdependencePolicy(actor(), id);
    }

    @GetMapping("/stakeholders/policies")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> stakePolicies() {
        return service.listStakeholderPoliciesAdmin();
    }

    @GetMapping("/stakeholders/domains/{domainId}/policies/available")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> stakeAvailable(@PathVariable Integer domainId) {
        return service.listStakeholderAvailablePolicies(domainId);
    }

    @PostMapping("/stakeholders/policies")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Map<String, Object>> stakeCreate(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createStakeholderPolicy(actor(), body));
    }

    @GetMapping("/stakeholders/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> stakeGet(@PathVariable Integer id) {
        return service.getStakeholderPolicy(id);
    }

    @PatchMapping("/stakeholders/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> stakePatch(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.updateStakeholderPolicy(actor(), id, body);
    }

    @DeleteMapping("/stakeholders/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> stakeDelete(@PathVariable Integer id) {
        return service.deleteStakeholderPolicy(actor(), id);
    }

    @GetMapping("/risks/policies")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> riskPolicies() {
        return service.listRiskPoliciesAdmin();
    }

    @GetMapping("/risks/domains/{domainId}/policies/available")
    @PreAuthorize("hasAuthority('ADMIN')")
    public List<Map<String, Object>> riskAvailable(@PathVariable Integer domainId) {
        return service.listRiskAvailablePolicies(domainId);
    }

    @PostMapping("/risks/policies")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Map<String, Object>> riskCreate(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createRiskPolicy(actor(), body));
    }

    @GetMapping("/risks/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> riskGet(@PathVariable Integer id) {
        return service.getRiskPolicy(id);
    }

    @PatchMapping("/risks/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> riskPatch(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        return service.updateRiskPolicy(actor(), id, body);
    }

    @DeleteMapping("/risks/policies/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public Map<String, Object> riskDelete(@PathVariable Integer id) {
        return service.deleteRiskPolicy(actor(), id);
    }
}

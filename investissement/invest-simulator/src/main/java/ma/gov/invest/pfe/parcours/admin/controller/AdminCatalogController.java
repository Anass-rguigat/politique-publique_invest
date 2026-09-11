package ma.gov.invest.pfe.parcours.admin.controller;

import ma.gov.invest.pfe.parcours.activity.dto.ActivityResponse;
import ma.gov.invest.pfe.parcours.activity.dto.ActivityUpsertRequest;
import ma.gov.invest.pfe.parcours.admin.dto.DashboardStats;
import ma.gov.invest.pfe.parcours.admin.service.AdminCatalogService;
import ma.gov.invest.pfe.parcours.administration.dto.AdministrationResponse;
import ma.gov.invest.pfe.parcours.administration.dto.AdministrationUpsertRequest;
import ma.gov.invest.pfe.parcours.authorization.dto.AuthorizationResponse;
import ma.gov.invest.pfe.parcours.authorization.dto.AuthorizationUpsertRequest;
import ma.gov.invest.pfe.parcours.common.dto.NamedResource;
import ma.gov.invest.pfe.parcours.common.dto.NamedUpsertRequest;
import ma.gov.invest.pfe.parcours.project.dto.ProjectResponse;
import ma.gov.invest.pfe.parcours.project.dto.ProjectUpsertRequest;
import ma.gov.invest.pfe.parcours.sector.dto.SectorResponse;
import ma.gov.invest.pfe.parcours.sector.dto.SectorUpsertRequest;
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
@RequestMapping("/api/admin/parcours")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCatalogController {

    private final AdminCatalogService catalogService;

    public AdminCatalogController(AdminCatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/dashboard")
    public DashboardStats dashboard() {
        return catalogService.dashboard();
    }

    @GetMapping("/sectors")
    public Page<SectorResponse> sectors(
            @RequestParam(required = false) String q, @PageableDefault(size = 20) Pageable pageable) {
        return catalogService.sectors(q, pageable);
    }

    @GetMapping("/sectors/{id}")
    public SectorResponse sector(@PathVariable Long id) {
        return catalogService.getSector(id);
    }

    @PostMapping("/sectors")
    public SectorResponse createSector(@Valid @RequestBody SectorUpsertRequest request) {
        return catalogService.createSector(request);
    }

    @PutMapping("/sectors/{id}")
    public SectorResponse updateSector(@PathVariable Long id, @Valid @RequestBody SectorUpsertRequest request) {
        return catalogService.updateSector(id, request);
    }

    @DeleteMapping("/sectors/{id}")
    public ResponseEntity<Void> deleteSector(@PathVariable Long id) {
        catalogService.deleteSector(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/activities")
    public Page<ActivityResponse> activities(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long sectorId,
            @PageableDefault(size = 20) Pageable pageable) {
        return catalogService.activities(q, sectorId, pageable);
    }

    @GetMapping("/activities/{id}")
    public ActivityResponse activity(@PathVariable Long id) {
        return catalogService.getActivity(id);
    }

    @PostMapping("/activities")
    public ActivityResponse createActivity(@Valid @RequestBody ActivityUpsertRequest request) {
        return catalogService.createActivity(request);
    }

    @PutMapping("/activities/{id}")
    public ActivityResponse updateActivity(@PathVariable Long id, @Valid @RequestBody ActivityUpsertRequest request) {
        return catalogService.updateActivity(id, request);
    }

    @DeleteMapping("/activities/{id}")
    public ResponseEntity<Void> deleteActivity(@PathVariable Long id) {
        catalogService.deleteActivity(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/projects")
    public Page<ProjectResponse> projects(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long activityId,
            @PageableDefault(size = 20) Pageable pageable) {
        return catalogService.projects(q, activityId, pageable);
    }

    @GetMapping("/projects/{id}")
    public ProjectResponse project(@PathVariable Long id) {
        return catalogService.getProject(id);
    }

    @PostMapping("/projects")
    public ProjectResponse createProject(@Valid @RequestBody ProjectUpsertRequest request) {
        return catalogService.createProject(request);
    }

    @PutMapping("/projects/{id}")
    public ProjectResponse updateProject(@PathVariable Long id, @Valid @RequestBody ProjectUpsertRequest request) {
        return catalogService.updateProject(id, request);
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        catalogService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/land-types")
    public Page<NamedResource> landTypes(
            @RequestParam(required = false) String q, @PageableDefault(size = 20) Pageable pageable) {
        return catalogService.landTypes(q, pageable);
    }

    @PostMapping("/land-types")
    public NamedResource createLandType(@Valid @RequestBody NamedUpsertRequest request) {
        return catalogService.createLandType(request);
    }

    @PutMapping("/land-types/{id}")
    public NamedResource updateLandType(@PathVariable Long id, @Valid @RequestBody NamedUpsertRequest request) {
        return catalogService.updateLandType(id, request);
    }

    @DeleteMapping("/land-types/{id}")
    public ResponseEntity<Void> deleteLandType(@PathVariable Long id) {
        catalogService.deleteLandType(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/nationalities")
    public Page<NamedResource> nationalities(
            @RequestParam(required = false) String q, @PageableDefault(size = 20) Pageable pageable) {
        return catalogService.nationalities(q, pageable);
    }

    @PostMapping("/nationalities")
    public NamedResource createNationality(@Valid @RequestBody NamedUpsertRequest request) {
        return catalogService.createNationality(request);
    }

    @PutMapping("/nationalities/{id}")
    public NamedResource updateNationality(@PathVariable Long id, @Valid @RequestBody NamedUpsertRequest request) {
        return catalogService.updateNationality(id, request);
    }

    @DeleteMapping("/nationalities/{id}")
    public ResponseEntity<Void> deleteNationality(@PathVariable Long id) {
        catalogService.deleteNationality(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/administrations")
    public Page<AdministrationResponse> administrations(
            @RequestParam(required = false) String q, @PageableDefault(size = 20) Pageable pageable) {
        return catalogService.administrations(q, pageable);
    }

    @GetMapping("/administrations/{id}")
    public AdministrationResponse administration(@PathVariable Long id) {
        return catalogService.getAdministration(id);
    }

    @PostMapping("/administrations")
    public AdministrationResponse createAdministration(@Valid @RequestBody AdministrationUpsertRequest request) {
        return catalogService.createAdministration(request);
    }

    @PutMapping("/administrations/{id}")
    public AdministrationResponse updateAdministration(
            @PathVariable Long id, @Valid @RequestBody AdministrationUpsertRequest request) {
        return catalogService.updateAdministration(id, request);
    }

    @DeleteMapping("/administrations/{id}")
    public ResponseEntity<Void> deleteAdministration(@PathVariable Long id) {
        catalogService.deleteAdministration(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/documents")
    public Page<NamedResource> documents(
            @RequestParam(required = false) String q, @PageableDefault(size = 20) Pageable pageable) {
        return catalogService.documents(q, pageable);
    }

    @PostMapping("/documents")
    public NamedResource createDocument(@Valid @RequestBody NamedUpsertRequest request) {
        return catalogService.createDocument(request);
    }

    @PutMapping("/documents/{id}")
    public NamedResource updateDocument(@PathVariable Long id, @Valid @RequestBody NamedUpsertRequest request) {
        return catalogService.updateDocument(id, request);
    }

    @DeleteMapping("/documents/{id}")
    public ResponseEntity<Void> deleteDocument(@PathVariable Long id) {
        catalogService.deleteDocument(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/authorizations")
    public Page<AuthorizationResponse> authorizations(
            @RequestParam(required = false) String q, @PageableDefault(size = 20) Pageable pageable) {
        return catalogService.authorizations(q, pageable);
    }

    @GetMapping("/authorizations/{id}")
    public AuthorizationResponse authorization(@PathVariable Long id) {
        return catalogService.getAuthorization(id);
    }

    @PostMapping("/authorizations")
    public AuthorizationResponse createAuthorization(@Valid @RequestBody AuthorizationUpsertRequest request) {
        return catalogService.createAuthorization(request);
    }

    @PutMapping("/authorizations/{id}")
    public AuthorizationResponse updateAuthorization(
            @PathVariable Long id, @Valid @RequestBody AuthorizationUpsertRequest request) {
        return catalogService.updateAuthorization(id, request);
    }

    @DeleteMapping("/authorizations/{id}")
    public ResponseEntity<Void> deleteAuthorization(@PathVariable Long id) {
        catalogService.deleteAuthorization(id);
        return ResponseEntity.noContent().build();
    }
}

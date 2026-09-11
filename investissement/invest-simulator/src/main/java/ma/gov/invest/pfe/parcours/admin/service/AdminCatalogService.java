package ma.gov.invest.pfe.parcours.admin.service;

import ma.gov.invest.pfe.parcours.activity.dto.ActivityResponse;
import ma.gov.invest.pfe.parcours.activity.dto.ActivityUpsertRequest;
import ma.gov.invest.pfe.parcours.activity.entity.Activity;
import ma.gov.invest.pfe.parcours.activity.repository.ActivityRepository;
import ma.gov.invest.pfe.parcours.admin.dto.DashboardStats;
import ma.gov.invest.pfe.parcours.administration.dto.AdministrationResponse;
import ma.gov.invest.pfe.parcours.administration.dto.AdministrationUpsertRequest;
import ma.gov.invest.pfe.parcours.administration.entity.Administration;
import ma.gov.invest.pfe.parcours.administration.repository.AdministrationRepository;
import ma.gov.invest.pfe.parcours.authorization.dto.AuthorizationResponse;
import ma.gov.invest.pfe.parcours.authorization.dto.AuthorizationUpsertRequest;
import ma.gov.invest.pfe.parcours.authorization.entity.AuthorizationDocument;
import ma.gov.invest.pfe.parcours.authorization.entity.AuthorizationEntity;
import ma.gov.invest.pfe.parcours.authorization.repository.AuthorizationDocumentRepository;
import ma.gov.invest.pfe.parcours.authorization.repository.AuthorizationRepository;
import ma.gov.invest.pfe.parcours.common.dto.NamedResource;
import ma.gov.invest.pfe.parcours.common.dto.NamedUpsertRequest;
import ma.gov.invest.pfe.parcours.document.entity.RequiredDocument;
import ma.gov.invest.pfe.parcours.document.repository.DocumentRepository;
import ma.gov.invest.pfe.parcours.exception.ApiException;
import ma.gov.invest.pfe.parcours.landtype.entity.LandType;
import ma.gov.invest.pfe.parcours.landtype.repository.LandTypeRepository;
import ma.gov.invest.pfe.parcours.nationality.entity.Nationality;
import ma.gov.invest.pfe.parcours.nationality.repository.NationalityRepository;
import ma.gov.invest.pfe.parcours.project.dto.ProjectResponse;
import ma.gov.invest.pfe.parcours.project.dto.ProjectUpsertRequest;
import ma.gov.invest.pfe.parcours.project.entity.InvestmentProject;
import ma.gov.invest.pfe.parcours.project.repository.InvestmentProjectRepository;
import ma.gov.invest.pfe.parcours.scenario.repository.ScenarioAuthorizationRepository;
import ma.gov.invest.pfe.parcours.scenario.repository.ScenarioRepository;
import ma.gov.invest.pfe.parcours.sector.dto.SectorResponse;
import ma.gov.invest.pfe.parcours.sector.dto.SectorUpsertRequest;
import ma.gov.invest.pfe.parcours.sector.entity.Sector;
import ma.gov.invest.pfe.parcours.sector.repository.SectorRepository;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminCatalogService {

    private final SectorRepository sectorRepository;
    private final ActivityRepository activityRepository;
    private final InvestmentProjectRepository projectRepository;
    private final LandTypeRepository landTypeRepository;
    private final NationalityRepository nationalityRepository;
    private final AdministrationRepository administrationRepository;
    private final DocumentRepository documentRepository;
    private final AuthorizationRepository authorizationRepository;
    private final AuthorizationDocumentRepository authorizationDocumentRepository;
    private final ScenarioRepository scenarioRepository;
    private final ScenarioAuthorizationRepository scenarioAuthorizationRepository;

    public AdminCatalogService(
            SectorRepository sectorRepository,
            ActivityRepository activityRepository,
            InvestmentProjectRepository projectRepository,
            LandTypeRepository landTypeRepository,
            NationalityRepository nationalityRepository,
            AdministrationRepository administrationRepository,
            DocumentRepository documentRepository,
            AuthorizationRepository authorizationRepository,
            AuthorizationDocumentRepository authorizationDocumentRepository,
            ScenarioRepository scenarioRepository,
            ScenarioAuthorizationRepository scenarioAuthorizationRepository) {
        this.sectorRepository = sectorRepository;
        this.activityRepository = activityRepository;
        this.projectRepository = projectRepository;
        this.landTypeRepository = landTypeRepository;
        this.nationalityRepository = nationalityRepository;
        this.administrationRepository = administrationRepository;
        this.documentRepository = documentRepository;
        this.authorizationRepository = authorizationRepository;
        this.authorizationDocumentRepository = authorizationDocumentRepository;
        this.scenarioRepository = scenarioRepository;
        this.scenarioAuthorizationRepository = scenarioAuthorizationRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStats dashboard() {
        return new DashboardStats(
                sectorRepository.count(),
                activityRepository.count(),
                projectRepository.count(),
                scenarioRepository.count(),
                authorizationRepository.count(),
                administrationRepository.count(),
                documentRepository.count(),
                landTypeRepository.count(),
                nationalityRepository.count(),
                scenarioAuthorizationRepository.count());
    }

    public Page<SectorResponse> sectors(String q, Pageable pageable) {
        return (blank(q) ? sectorRepository.findAll(pageable) : sectorRepository.findByNameContainingIgnoreCase(q.trim(), pageable))
                .map(this::toSector);
    }

    public SectorResponse getSector(Long id) {
        return toSector(sectorRepository.findById(id).orElseThrow(() -> notFound("SECTOR_NOT_FOUND", "Secteur introuvable.")));
    }

    @Transactional
    public SectorResponse createSector(SectorUpsertRequest request) {
        if (sectorRepository.existsByNameIgnoreCase(request.name())) {
            throw ApiException.conflict("DUPLICATE_NAME", "Un secteur avec ce nom existe déjà.");
        }
        Sector sector = new Sector();
        apply(sector, request);
        return toSector(sectorRepository.save(sector));
    }

    @Transactional
    public SectorResponse updateSector(Long id, SectorUpsertRequest request) {
        Sector sector = sectorRepository.findById(id).orElseThrow(() -> notFound("SECTOR_NOT_FOUND", "Secteur introuvable."));
        if (sectorRepository.existsByNameIgnoreCaseAndIdNot(request.name(), id)) {
            throw ApiException.conflict("DUPLICATE_NAME", "Un secteur avec ce nom existe déjà.");
        }
        apply(sector, request);
        return toSector(sector);
    }

    public Page<ActivityResponse> activities(String q, Long sectorId, Pageable pageable) {
        boolean hasQ = !blank(q);
        boolean hasSector = sectorId != null;
        Page<Activity> page;
        if (hasSector && hasQ) {
            page = activityRepository.findBySectorIdAndNameContainingIgnoreCase(sectorId, q.trim(), pageable);
        } else if (hasSector) {
            page = activityRepository.findBySectorId(sectorId, pageable);
        } else if (hasQ) {
            page = activityRepository.findByNameContainingIgnoreCase(q.trim(), pageable);
        } else {
            page = activityRepository.findAll(pageable);
        }
        return page.map(this::toActivity);
    }

    public ActivityResponse getActivity(Long id) {
        return toActivity(activityRepository.findById(id)
                .orElseThrow(() -> notFound("ACTIVITY_NOT_FOUND", "Activité introuvable.")));
    }

    @Transactional
    public ActivityResponse createActivity(ActivityUpsertRequest request) {
        if (activityRepository.existsByNameIgnoreCase(request.name())) {
            throw ApiException.conflict("DUPLICATE_NAME", "Une activité avec ce nom existe déjà.");
        }
        Activity activity = new Activity();
        apply(activity, request);
        return toActivity(activityRepository.save(activity));
    }

    @Transactional
    public ActivityResponse updateActivity(Long id, ActivityUpsertRequest request) {
        Activity activity = activityRepository.findById(id)
                .orElseThrow(() -> notFound("ACTIVITY_NOT_FOUND", "Activité introuvable."));
        if (activityRepository.existsByNameIgnoreCaseAndIdNot(request.name(), id)) {
            throw ApiException.conflict("DUPLICATE_NAME", "Une activité avec ce nom existe déjà.");
        }
        apply(activity, request);
        return toActivity(activity);
    }

    public Page<ProjectResponse> projects(String q, Long activityId, Pageable pageable) {
        boolean hasQ = !blank(q);
        boolean hasActivity = activityId != null;
        Page<InvestmentProject> page;
        if (hasActivity && hasQ) {
            page = projectRepository.findByActivityIdAndNameContainingIgnoreCase(activityId, q.trim(), pageable);
        } else if (hasActivity) {
            page = projectRepository.findByActivityId(activityId, pageable);
        } else if (hasQ) {
            page = projectRepository.findByNameContainingIgnoreCase(q.trim(), pageable);
        } else {
            page = projectRepository.findAll(pageable);
        }
        return page.map(this::toProject);
    }

    public ProjectResponse getProject(Long id) {
        return toProject(projectRepository.findById(id).orElseThrow(() -> notFound("PROJECT_NOT_FOUND", "Projet introuvable.")));
    }

    @Transactional
    public ProjectResponse createProject(ProjectUpsertRequest request) {
        if (projectRepository.existsByNameIgnoreCase(request.name())) {
            throw ApiException.conflict("DUPLICATE_NAME", "Un projet avec ce nom existe déjà.");
        }
        InvestmentProject project = new InvestmentProject();
        apply(project, request);
        return toProject(projectRepository.save(project));
    }

    @Transactional
    public ProjectResponse updateProject(Long id, ProjectUpsertRequest request) {
        InvestmentProject project = projectRepository.findById(id)
                .orElseThrow(() -> notFound("PROJECT_NOT_FOUND", "Projet introuvable."));
        if (projectRepository.existsByNameIgnoreCaseAndIdNot(request.name(), id)) {
            throw ApiException.conflict("DUPLICATE_NAME", "Un projet avec ce nom existe déjà.");
        }
        apply(project, request);
        return toProject(project);
    }

    public Page<NamedResource> landTypes(String q, Pageable pageable) {
        return (blank(q)
                        ? landTypeRepository.findAll(pageable)
                        : landTypeRepository.findByNameContainingIgnoreCase(q.trim(), pageable))
                .map(l -> new NamedResource(l.getId(), l.getName(), l.getDescription(), l.isActive()));
    }

    @Transactional
    public NamedResource createLandType(NamedUpsertRequest request) {
        if (landTypeRepository.existsByNameIgnoreCase(request.name())) {
            throw ApiException.conflict("DUPLICATE_NAME", "Ce type de foncier existe déjà.");
        }
        LandType entity = new LandType();
        entity.setName(request.name().trim());
        entity.setDescription(request.description());
        entity.setActive(request.active() == null || request.active());
        entity = landTypeRepository.save(entity);
        return new NamedResource(entity.getId(), entity.getName(), entity.getDescription(), entity.isActive());
    }

    @Transactional
    public NamedResource updateLandType(Long id, NamedUpsertRequest request) {
        LandType entity = landTypeRepository.findById(id)
                .orElseThrow(() -> notFound("LAND_TYPE_NOT_FOUND", "Type de foncier introuvable."));
        if (landTypeRepository.existsByNameIgnoreCaseAndIdNot(request.name(), id)) {
            throw ApiException.conflict("DUPLICATE_NAME", "Ce type de foncier existe déjà.");
        }
        entity.setName(request.name().trim());
        entity.setDescription(request.description());
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        return new NamedResource(entity.getId(), entity.getName(), entity.getDescription(), entity.isActive());
    }

    public Page<NamedResource> nationalities(String q, Pageable pageable) {
        return (blank(q)
                        ? nationalityRepository.findAll(pageable)
                        : nationalityRepository.findByNameContainingIgnoreCase(q.trim(), pageable))
                .map(n -> new NamedResource(n.getId(), n.getName(), n.getDescription(), n.isActive()));
    }

    @Transactional
    public NamedResource createNationality(NamedUpsertRequest request) {
        if (nationalityRepository.existsByNameIgnoreCase(request.name())) {
            throw ApiException.conflict("DUPLICATE_NAME", "Cette nationalité existe déjà.");
        }
        Nationality entity = new Nationality();
        entity.setName(request.name().trim());
        entity.setDescription(request.description());
        entity.setActive(request.active() == null || request.active());
        entity = nationalityRepository.save(entity);
        return new NamedResource(entity.getId(), entity.getName(), entity.getDescription(), entity.isActive());
    }

    @Transactional
    public NamedResource updateNationality(Long id, NamedUpsertRequest request) {
        Nationality entity = nationalityRepository.findById(id)
                .orElseThrow(() -> notFound("NATIONALITY_NOT_FOUND", "Nationalité introuvable."));
        if (nationalityRepository.existsByNameIgnoreCaseAndIdNot(request.name(), id)) {
            throw ApiException.conflict("DUPLICATE_NAME", "Cette nationalité existe déjà.");
        }
        entity.setName(request.name().trim());
        entity.setDescription(request.description());
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        return new NamedResource(entity.getId(), entity.getName(), entity.getDescription(), entity.isActive());
    }

    public Page<AdministrationResponse> administrations(String q, Pageable pageable) {
        return (blank(q)
                        ? administrationRepository.findAll(pageable)
                        : administrationRepository.findByNameContainingIgnoreCase(q.trim(), pageable))
                .map(this::toAdmin);
    }

    public AdministrationResponse getAdministration(Long id) {
        return toAdmin(administrationRepository.findById(id)
                .orElseThrow(() -> notFound("ADMINISTRATION_NOT_FOUND", "Administration introuvable.")));
    }

    @Transactional
    public AdministrationResponse createAdministration(AdministrationUpsertRequest request) {
        if (administrationRepository.existsByNameIgnoreCase(request.name())) {
            throw ApiException.conflict("DUPLICATE_NAME", "Cette administration existe déjà.");
        }
        Administration entity = new Administration();
        apply(entity, request);
        return toAdmin(administrationRepository.save(entity));
    }

    @Transactional
    public AdministrationResponse updateAdministration(Long id, AdministrationUpsertRequest request) {
        Administration entity = administrationRepository.findById(id)
                .orElseThrow(() -> notFound("ADMINISTRATION_NOT_FOUND", "Administration introuvable."));
        if (administrationRepository.existsByNameIgnoreCaseAndIdNot(request.name(), id)) {
            throw ApiException.conflict("DUPLICATE_NAME", "Cette administration existe déjà.");
        }
        apply(entity, request);
        return toAdmin(entity);
    }

    public Page<NamedResource> documents(String q, Pageable pageable) {
        return (blank(q)
                        ? documentRepository.findAll(pageable)
                        : documentRepository.findByNameContainingIgnoreCase(q.trim(), pageable))
                .map(d -> new NamedResource(d.getId(), d.getName(), d.getDescription(), d.isActive()));
    }

    @Transactional
    public NamedResource createDocument(NamedUpsertRequest request) {
        if (documentRepository.existsByNameIgnoreCase(request.name())) {
            throw ApiException.conflict("DUPLICATE_NAME", "Ce document existe déjà.");
        }
        RequiredDocument entity = new RequiredDocument();
        entity.setName(request.name().trim());
        entity.setDescription(request.description());
        entity.setActive(request.active() == null || request.active());
        entity = documentRepository.save(entity);
        return new NamedResource(entity.getId(), entity.getName(), entity.getDescription(), entity.isActive());
    }

    @Transactional
    public NamedResource updateDocument(Long id, NamedUpsertRequest request) {
        RequiredDocument entity = documentRepository.findById(id)
                .orElseThrow(() -> notFound("DOCUMENT_NOT_FOUND", "Document introuvable."));
        if (documentRepository.existsByNameIgnoreCaseAndIdNot(request.name(), id)) {
            throw ApiException.conflict("DUPLICATE_NAME", "Ce document existe déjà.");
        }
        entity.setName(request.name().trim());
        entity.setDescription(request.description());
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        return new NamedResource(entity.getId(), entity.getName(), entity.getDescription(), entity.isActive());
    }

    public Page<AuthorizationResponse> authorizations(String q, Pageable pageable) {
        return (blank(q)
                        ? authorizationRepository.findAll(pageable)
                        : authorizationRepository.findByNameContainingIgnoreCase(q.trim(), pageable))
                .map(this::toAuth);
    }

    public AuthorizationResponse getAuthorization(Long id) {
        return toAuth(authorizationRepository.findById(id)
                .orElseThrow(() -> notFound("AUTHORIZATION_NOT_FOUND", "Autorisation introuvable.")));
    }

    @Transactional
    public AuthorizationResponse createAuthorization(AuthorizationUpsertRequest request) {
        if (authorizationRepository.existsByNameIgnoreCase(request.name())) {
            throw ApiException.conflict("DUPLICATE_NAME", "Cette autorisation existe déjà.");
        }
        AuthorizationEntity entity = new AuthorizationEntity();
        apply(entity, request);
        entity = authorizationRepository.save(entity);
        replaceDocuments(entity, request.documentIds());
        return toAuth(entity);
    }

    @Transactional
    public AuthorizationResponse updateAuthorization(Long id, AuthorizationUpsertRequest request) {
        AuthorizationEntity entity = authorizationRepository.findById(id)
                .orElseThrow(() -> notFound("AUTHORIZATION_NOT_FOUND", "Autorisation introuvable."));
        if (authorizationRepository.existsByNameIgnoreCaseAndIdNot(request.name(), id)) {
            throw ApiException.conflict("DUPLICATE_NAME", "Cette autorisation existe déjà.");
        }
        int previousDuration = entity.getDurationDays();
        apply(entity, request);
        replaceDocuments(entity, request.documentIds());
        // Keep scenario steps in sync — duration lives on the authorization.
        if (request.durationDays() != null && request.durationDays() != previousDuration) {
            for (var step : scenarioAuthorizationRepository.findByAuthorizationId(id)) {
                step.setDurationDays(entity.getDurationDays());
            }
        }
        return toAuth(entity);
    }

    @Transactional
    public void deleteSector(Long id) {
        sectorRepository.findById(id).orElseThrow(() -> notFound("SECTOR_NOT_FOUND", "Secteur introuvable."));
        assertUnused(
                activityRepository.existsBySectorId(id),
                "Impossible de supprimer ce secteur : des activités y sont encore associées. Supprimez d'abord ces activités.");
        assertUnused(
                scenarioRepository.existsBySectorId(id),
                "Impossible de supprimer ce secteur : des scénarios y sont encore associés. Supprimez d'abord ces scénarios.");
        sectorRepository.deleteById(id);
    }

    @Transactional
    public void deleteActivity(Long id) {
        activityRepository.findById(id).orElseThrow(() -> notFound("ACTIVITY_NOT_FOUND", "Activité introuvable."));
        assertUnused(
                projectRepository.existsByActivityId(id),
                "Impossible de supprimer cette activité : des projets y sont encore associés. Supprimez d'abord ces projets.");
        assertUnused(
                scenarioRepository.existsByActivityId(id),
                "Impossible de supprimer cette activité : des scénarios y sont encore associés. Supprimez d'abord ces scénarios.");
        activityRepository.deleteById(id);
    }

    @Transactional
    public void deleteProject(Long id) {
        projectRepository.findById(id).orElseThrow(() -> notFound("PROJECT_NOT_FOUND", "Projet introuvable."));
        assertUnused(
                scenarioRepository.existsByInvestmentProjectId(id),
                "Impossible de supprimer ce projet : des scénarios y sont encore associés. Supprimez d'abord ces scénarios.");
        projectRepository.deleteById(id);
    }

    @Transactional
    public void deleteLandType(Long id) {
        landTypeRepository.findById(id).orElseThrow(() -> notFound("LAND_TYPE_NOT_FOUND", "Type de foncier introuvable."));
        assertUnused(
                scenarioRepository.existsByLandTypeId(id),
                "Impossible de supprimer ce type de foncier : des scénarios y sont encore associés. Supprimez d'abord ces scénarios.");
        landTypeRepository.deleteById(id);
    }

    @Transactional
    public void deleteNationality(Long id) {
        nationalityRepository.findById(id).orElseThrow(() -> notFound("NATIONALITY_NOT_FOUND", "Nationalité introuvable."));
        assertUnused(
                scenarioRepository.existsByNationalityId(id),
                "Impossible de supprimer cette nationalité : des scénarios y sont encore associés. Supprimez d'abord ces scénarios.");
        nationalityRepository.deleteById(id);
    }

    @Transactional
    public void deleteAdministration(Long id) {
        administrationRepository.findById(id)
                .orElseThrow(() -> notFound("ADMINISTRATION_NOT_FOUND", "Administration introuvable."));
        assertUnused(
                authorizationRepository.existsByAdministrationId(id),
                "Impossible de supprimer cette administration : des autorisations y sont encore associées. Supprimez d'abord ces autorisations.");
        administrationRepository.deleteById(id);
    }

    @Transactional
    public void deleteDocument(Long id) {
        documentRepository.findById(id).orElseThrow(() -> notFound("DOCUMENT_NOT_FOUND", "Document introuvable."));
        assertUnused(
                authorizationDocumentRepository.existsByDocumentId(id),
                "Impossible de supprimer ce document : des autorisations y sont encore associées. Retirez d'abord ce document des autorisations.");
        documentRepository.deleteById(id);
    }

    @Transactional
    public void deleteAuthorization(Long id) {
        authorizationRepository.findById(id)
                .orElseThrow(() -> notFound("AUTHORIZATION_NOT_FOUND", "Autorisation introuvable."));
        assertUnused(
                scenarioAuthorizationRepository.existsByAuthorizationId(id),
                "Impossible de supprimer cette autorisation : elle est encore utilisée dans des parcours. Retirez-la d'abord des scénarios.");
        authorizationDocumentRepository.deleteByAuthorizationId(id);
        authorizationRepository.deleteById(id);
    }

    private static boolean blank(String q) {
        return q == null || q.isBlank();
    }

    private static void assertUnused(boolean used, String message) {
        if (used) {
            throw ApiException.conflict("RESOURCE_IN_USE", message);
        }
    }

    private void replaceDocuments(AuthorizationEntity entity, List<Long> documentIds) {
        authorizationDocumentRepository.deleteByAuthorizationId(entity.getId());
        if (documentIds == null) {
            return;
        }
        int sort = 0;
        for (Long documentId : documentIds) {
            RequiredDocument document = documentRepository.findById(documentId)
                    .orElseThrow(() -> notFound("DOCUMENT_NOT_FOUND", "Document introuvable."));
            AuthorizationDocument link = new AuthorizationDocument();
            link.setAuthorization(entity);
            link.setDocument(document);
            link.setSortOrder(sort++);
            authorizationDocumentRepository.save(link);
        }
    }

    private void apply(Sector sector, SectorUpsertRequest request) {
        sector.setName(request.name().trim());
        sector.setDescription(request.description());
        sector.setActive(request.active() == null || request.active());
    }

    private void apply(Activity activity, ActivityUpsertRequest request) {
        Sector sector = sectorRepository.findById(request.sectorId())
                .orElseThrow(() -> notFound("SECTOR_NOT_FOUND", "Secteur introuvable."));
        activity.setName(request.name().trim());
        activity.setDescription(request.description());
        activity.setSector(sector);
        activity.setActive(request.active() == null || request.active());
    }

    private void apply(InvestmentProject project, ProjectUpsertRequest request) {
        Activity activity = activityRepository.findById(request.activityId())
                .orElseThrow(() -> notFound("ACTIVITY_NOT_FOUND", "Activité introuvable."));
        project.setName(request.name().trim());
        project.setDescription(request.description());
        project.setActivity(activity);
        project.setActive(request.active() == null || request.active());
    }

    private void apply(Administration entity, AdministrationUpsertRequest request) {
        entity.setName(request.name().trim());
        entity.setType(request.type());
        entity.setDescription(request.description());
        entity.setActive(request.active() == null || request.active());
    }

    private void apply(AuthorizationEntity entity, AuthorizationUpsertRequest request) {
        Administration admin = administrationRepository.findById(request.administrationId())
                .orElseThrow(() -> notFound("ADMINISTRATION_NOT_FOUND", "Administration introuvable."));
        entity.setName(request.name().trim());
        entity.setAdministration(admin);
        entity.setDurationDays(request.durationDays());
        entity.setUrl(request.url());
        entity.setMission(request.mission());
        entity.setAddress(request.address());
        entity.setPhone(request.phone());
        entity.setEmail(request.email());
        entity.setActive(request.active() == null || request.active());
    }

    private SectorResponse toSector(Sector s) {
        return new SectorResponse(s.getId(), s.getName(), s.getDescription(), s.isActive());
    }

    private ActivityResponse toActivity(Activity a) {
        return new ActivityResponse(
                a.getId(), a.getName(), a.getDescription(), a.getSector().getId(), a.getSector().getName(), a.isActive());
    }

    private ProjectResponse toProject(InvestmentProject p) {
        return new ProjectResponse(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getActivity().getId(),
                p.getActivity().getName(),
                p.getActivity().getSector().getId(),
                p.getActivity().getSector().getName(),
                p.isActive());
    }

    private AdministrationResponse toAdmin(Administration a) {
        return new AdministrationResponse(
                a.getId(), a.getName(), a.getType(), a.getDescription(), a.isActive());
    }

    private AuthorizationResponse toAuth(AuthorizationEntity a) {
        List<AuthorizationDocument> docs =
                authorizationDocumentRepository.findByAuthorizationIdOrderBySortOrderAsc(a.getId());
        List<Long> ids = new ArrayList<>();
        List<String> names = new ArrayList<>();
        for (AuthorizationDocument d : docs) {
            ids.add(d.getDocument().getId());
            names.add(d.getDocument().getName());
        }
        return new AuthorizationResponse(
                a.getId(),
                a.getName(),
                a.getAdministration().getId(),
                a.getAdministration().getName(),
                a.getDurationDays(),
                a.getUrl(),
                a.getMission(),
                a.getAddress(),
                a.getPhone(),
                a.getEmail(),
                a.isActive(),
                ids,
                names);
    }

    private static ApiException notFound(String code, String message) {
        return ApiException.notFound(code, message);
    }
}

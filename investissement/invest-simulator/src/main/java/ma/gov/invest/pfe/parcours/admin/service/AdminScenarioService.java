package ma.gov.invest.pfe.parcours.admin.service;

import ma.gov.invest.pfe.parcours.activity.repository.ActivityRepository;
import ma.gov.invest.pfe.parcours.authorization.entity.AuthorizationEntity;
import ma.gov.invest.pfe.parcours.authorization.repository.AuthorizationRepository;
import ma.gov.invest.pfe.parcours.exception.ApiException;
import ma.gov.invest.pfe.parcours.landtype.repository.LandTypeRepository;
import ma.gov.invest.pfe.parcours.nationality.repository.NationalityRepository;
import ma.gov.invest.pfe.parcours.project.repository.InvestmentProjectRepository;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioDetailResponse;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioListItem;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioStepResponse;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioStepUpsertRequest;
import ma.gov.invest.pfe.parcours.scenario.dto.ScenarioUpsertRequest;
import ma.gov.invest.pfe.parcours.scenario.entity.Scenario;
import ma.gov.invest.pfe.parcours.scenario.entity.ScenarioAuthorization;
import ma.gov.invest.pfe.parcours.scenario.entity.ScenarioLink;
import ma.gov.invest.pfe.parcours.scenario.repository.ScenarioAuthorizationRepository;
import ma.gov.invest.pfe.parcours.scenario.repository.ScenarioLinkRepository;
import ma.gov.invest.pfe.parcours.scenario.repository.ScenarioRepository;
import ma.gov.invest.pfe.parcours.sector.repository.SectorRepository;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminScenarioService {

    private final ScenarioRepository scenarioRepository;
    private final ScenarioAuthorizationRepository stepRepository;
    private final ScenarioLinkRepository linkRepository;
    private final SectorRepository sectorRepository;
    private final ActivityRepository activityRepository;
    private final InvestmentProjectRepository projectRepository;
    private final LandTypeRepository landTypeRepository;
    private final NationalityRepository nationalityRepository;
    private final AuthorizationRepository authorizationRepository;

    public AdminScenarioService(
            ScenarioRepository scenarioRepository,
            ScenarioAuthorizationRepository stepRepository,
            ScenarioLinkRepository linkRepository,
            SectorRepository sectorRepository,
            ActivityRepository activityRepository,
            InvestmentProjectRepository projectRepository,
            LandTypeRepository landTypeRepository,
            NationalityRepository nationalityRepository,
            AuthorizationRepository authorizationRepository) {
        this.scenarioRepository = scenarioRepository;
        this.stepRepository = stepRepository;
        this.linkRepository = linkRepository;
        this.sectorRepository = sectorRepository;
        this.activityRepository = activityRepository;
        this.projectRepository = projectRepository;
        this.landTypeRepository = landTypeRepository;
        this.nationalityRepository = nationalityRepository;
        this.authorizationRepository = authorizationRepository;
    }

    @Transactional(readOnly = true)
    public Page<ScenarioListItem> search(String q, Long sectorId, Long landTypeId, Long nationalityId, Pageable pageable) {
        Specification<Scenario> spec = (root, query, cb) -> {
            if (query != null) {
                query.distinct(true);
            }
            List<Predicate> predicates = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String like = "%" + q.toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("excelCode")), like),
                        cb.like(cb.lower(root.get("sector").get("name")), like),
                        cb.like(cb.lower(root.get("activity").get("name")), like),
                        cb.like(cb.lower(root.get("investmentProject").get("name")), like),
                        cb.like(cb.lower(root.get("landType").get("name")), like),
                        cb.like(cb.lower(root.get("nationality").get("name")), like)));
            }
            if (sectorId != null) {
                predicates.add(cb.equal(root.get("sector").get("id"), sectorId));
            }
            if (landTypeId != null) {
                predicates.add(cb.equal(root.get("landType").get("id"), landTypeId));
            }
            if (nationalityId != null) {
                predicates.add(cb.equal(root.get("nationality").get("id"), nationalityId));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
        return scenarioRepository.findAll(spec, pageable).map(this::toListItem);
    }

    @Transactional(readOnly = true)
    public ScenarioDetailResponse get(Long id) {
        Scenario scenario = scenarioRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("SCENARIO_NOT_FOUND", "Scénario introuvable."));
        return toDetail(scenario);
    }

    @Transactional
    public ScenarioDetailResponse create(ScenarioUpsertRequest request) {
        assertUnique(request, null);
        Scenario scenario = new Scenario();
        apply(scenario, request);
        return toDetail(scenarioRepository.save(scenario));
    }

    @Transactional
    public ScenarioDetailResponse update(Long id, ScenarioUpsertRequest request) {
        Scenario scenario = scenarioRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("SCENARIO_NOT_FOUND", "Scénario introuvable."));
        assertUnique(request, id);
        apply(scenario, request);
        return toDetail(scenario);
    }

    @Transactional
    public ScenarioDetailResponse addStep(Long scenarioId, ScenarioStepUpsertRequest request) {
        Scenario scenario = scenarioRepository.findById(scenarioId)
                .orElseThrow(() -> ApiException.notFound("SCENARIO_NOT_FOUND", "Scénario introuvable."));
        boolean orderTaken = scenario.getSteps().stream().anyMatch(s -> s.getStepOrder() == request.stepOrder());
        if (orderTaken) {
            throw ApiException.conflict("DUPLICATE_STEP", "Cet ordre d'étape est déjà utilisé.");
        }
        AuthorizationEntity authorization = authorizationRepository.findById(request.authorizationId())
                .orElseThrow(() -> ApiException.notFound("AUTHORIZATION_NOT_FOUND", "Autorisation introuvable."));
        ScenarioAuthorization step = new ScenarioAuthorization();
        step.setScenario(scenario);
        step.setAuthorization(authorization);
        step.setStepOrder(request.stepOrder());
        int duration = request.durationDays() != null ? request.durationDays() : authorization.getDurationDays();
        step.setDurationDays(duration);
        step.setDescription(request.description());
        stepRepository.save(step);
        return get(scenarioId);
    }

    @Transactional
    public ScenarioDetailResponse updateStep(Long scenarioId, Long stepId, ScenarioStepUpsertRequest request) {
        ScenarioAuthorization step = stepRepository.findById(stepId)
                .orElseThrow(() -> ApiException.notFound("STEP_NOT_FOUND", "Étape introuvable."));
        if (!step.getScenario().getId().equals(scenarioId)) {
            throw ApiException.notFound("STEP_NOT_FOUND", "Étape introuvable.");
        }
        boolean orderTaken = step.getScenario().getSteps().stream()
                .anyMatch(s -> !s.getId().equals(stepId) && s.getStepOrder() == request.stepOrder());
        if (orderTaken) {
            throw ApiException.conflict("DUPLICATE_STEP", "Cet ordre d'étape est déjà utilisé.");
        }
        AuthorizationEntity authorization = authorizationRepository.findById(request.authorizationId())
                .orElseThrow(() -> ApiException.notFound("AUTHORIZATION_NOT_FOUND", "Autorisation introuvable."));
        step.setAuthorization(authorization);
        step.setStepOrder(request.stepOrder());
        int duration = request.durationDays() != null ? request.durationDays() : authorization.getDurationDays();
        step.setDurationDays(duration);
        step.setDescription(request.description());
        return get(scenarioId);
    }

    @Transactional
    public ScenarioDetailResponse deleteStep(Long scenarioId, Long stepId) {
        ScenarioAuthorization step = stepRepository.findById(stepId)
                .orElseThrow(() -> ApiException.notFound("STEP_NOT_FOUND", "Étape introuvable."));
        if (!step.getScenario().getId().equals(scenarioId)) {
            throw ApiException.notFound("STEP_NOT_FOUND", "Étape introuvable.");
        }
        stepRepository.delete(step);
        return get(scenarioId);
    }

    @Transactional
    public void delete(Long id) {
        Scenario scenario = scenarioRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("SCENARIO_NOT_FOUND", "Scénario introuvable."));
        scenarioRepository.delete(scenario);
    }

    private void assertUnique(ScenarioUpsertRequest request, Long id) {
        boolean exists = id == null
                ? scenarioRepository.existsByActivityIdAndInvestmentProjectIdAndLandTypeIdAndNationalityId(
                        request.activityId(),
                        request.investmentProjectId(),
                        request.landTypeId(),
                        request.nationalityId())
                : scenarioRepository.existsByActivityIdAndInvestmentProjectIdAndLandTypeIdAndNationalityIdAndIdNot(
                        request.activityId(),
                        request.investmentProjectId(),
                        request.landTypeId(),
                        request.nationalityId(),
                        id);
        if (exists) {
            throw ApiException.conflict(
                    "DUPLICATE_SCENARIO",
                    "Un scénario existe déjà pour cette combinaison activité / projet / foncier / nationalité.");
        }
    }

    private void apply(Scenario scenario, ScenarioUpsertRequest request) {
        var sector = sectorRepository.findById(request.sectorId())
                .orElseThrow(() -> ApiException.notFound("SECTOR_NOT_FOUND", "Secteur introuvable."));
        var activity = activityRepository.findById(request.activityId())
                .orElseThrow(() -> ApiException.notFound("ACTIVITY_NOT_FOUND", "Activité introuvable."));
        if (!activity.getSector().getId().equals(sector.getId())) {
            throw ApiException.badRequest("INVALID_ACTIVITY", "L'activité n'appartient pas au secteur.");
        }
        var project = projectRepository.findById(request.investmentProjectId())
                .orElseThrow(() -> ApiException.notFound("PROJECT_NOT_FOUND", "Projet introuvable."));
        if (!project.getActivity().getId().equals(activity.getId())) {
            throw ApiException.badRequest("INVALID_PROJECT", "Le projet n'appartient pas à l'activité.");
        }
        var land = landTypeRepository.findById(request.landTypeId())
                .orElseThrow(() -> ApiException.notFound("LAND_TYPE_NOT_FOUND", "Type de foncier introuvable."));
        var nationality = nationalityRepository.findById(request.nationalityId())
                .orElseThrow(() -> ApiException.notFound("NATIONALITY_NOT_FOUND", "Nationalité introuvable."));
        scenario.setExcelCode(request.excelCode() == null || request.excelCode().isBlank() ? "CUSTOM" : request.excelCode());
        scenario.setSector(sector);
        scenario.setActivity(activity);
        scenario.setInvestmentProject(project);
        scenario.setLandType(land);
        scenario.setNationality(nationality);
        scenario.setActive(request.active() == null || request.active());
        scenario.getLinks().clear();
        if (request.usefulLinks() != null) {
            for (String url : request.usefulLinks()) {
                if (url == null || url.isBlank()) {
                    continue;
                }
                ScenarioLink link = new ScenarioLink();
                link.setScenario(scenario);
                link.setUrl(url.trim());
                scenario.getLinks().add(link);
            }
        }
    }

    private ScenarioListItem toListItem(Scenario s) {
        return new ScenarioListItem(
                s.getId(),
                s.getExcelCode(),
                s.getSector().getName(),
                s.getActivity().getName(),
                s.getInvestmentProject().getName(),
                s.getLandType().getName(),
                s.getNationality().getName(),
                s.getSteps().size(),
                s.isActive());
    }

    private ScenarioDetailResponse toDetail(Scenario s) {
        List<ScenarioStepResponse> steps = stepRepository.findByScenarioIdOrderByStepOrderAsc(s.getId()).stream()
                .map(st -> new ScenarioStepResponse(
                        st.getId(),
                        st.getStepOrder(),
                        st.getAuthorization().getId(),
                        st.getAuthorization().getName(),
                        st.getAuthorization().getDurationDays(),
                        st.getDescription()))
                .toList();
        List<String> links = s.getLinks().stream().map(ScenarioLink::getUrl).toList();
        return new ScenarioDetailResponse(
                s.getId(),
                s.getExcelCode(),
                s.getSector().getId(),
                s.getActivity().getId(),
                s.getInvestmentProject().getId(),
                s.getLandType().getId(),
                s.getNationality().getId(),
                s.getSector().getName(),
                s.getActivity().getName(),
                s.getInvestmentProject().getName(),
                s.getLandType().getName(),
                s.getNationality().getName(),
                s.isActive(),
                links,
                steps);
    }
}

package ma.gov.invest.pfe.parcours.simulation.service;

import ma.gov.invest.pfe.parcours.activity.entity.Activity;
import ma.gov.invest.pfe.parcours.activity.repository.ActivityRepository;
import ma.gov.invest.pfe.parcours.authorization.entity.AuthorizationDocument;
import ma.gov.invest.pfe.parcours.authorization.entity.AuthorizationEntity;
import ma.gov.invest.pfe.parcours.exception.ApiException;
import ma.gov.invest.pfe.parcours.landtype.repository.LandTypeRepository;
import ma.gov.invest.pfe.parcours.nationality.repository.NationalityRepository;
import ma.gov.invest.pfe.parcours.project.entity.InvestmentProject;
import ma.gov.invest.pfe.parcours.project.repository.InvestmentProjectRepository;
import ma.gov.invest.pfe.parcours.scenario.entity.Scenario;
import ma.gov.invest.pfe.parcours.scenario.entity.ScenarioAuthorization;
import ma.gov.invest.pfe.parcours.scenario.entity.ScenarioLink;
import ma.gov.invest.pfe.parcours.scenario.repository.ScenarioAuthorizationRepository;
import ma.gov.invest.pfe.parcours.scenario.repository.ScenarioRepository;
import ma.gov.invest.pfe.parcours.sector.repository.SectorRepository;
import ma.gov.invest.pfe.parcours.simulation.dto.SimulationRequest;
import ma.gov.invest.pfe.parcours.simulation.dto.SimulationResponse;
import ma.gov.invest.pfe.parcours.simulation.dto.SimulationStep;
import ma.gov.invest.pfe.parcours.simulation.dto.SimulationSummary;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SimulationService {

    private final SectorRepository sectorRepository;
    private final ActivityRepository activityRepository;
    private final InvestmentProjectRepository projectRepository;
    private final LandTypeRepository landTypeRepository;
    private final NationalityRepository nationalityRepository;
    private final ScenarioRepository scenarioRepository;
    private final ScenarioAuthorizationRepository scenarioAuthorizationRepository;

    public SimulationService(
            SectorRepository sectorRepository,
            ActivityRepository activityRepository,
            InvestmentProjectRepository projectRepository,
            LandTypeRepository landTypeRepository,
            NationalityRepository nationalityRepository,
            ScenarioRepository scenarioRepository,
            ScenarioAuthorizationRepository scenarioAuthorizationRepository) {
        this.sectorRepository = sectorRepository;
        this.activityRepository = activityRepository;
        this.projectRepository = projectRepository;
        this.landTypeRepository = landTypeRepository;
        this.nationalityRepository = nationalityRepository;
        this.scenarioRepository = scenarioRepository;
        this.scenarioAuthorizationRepository = scenarioAuthorizationRepository;
    }

    @Transactional(readOnly = true)
    public SimulationResponse simulate(SimulationRequest request) {
        var sector = sectorRepository.findById(request.sectorId())
                .orElseThrow(() -> ApiException.badRequest("INVALID_SECTOR", "Secteur introuvable."));
        if (!sector.isActive()) {
            throw ApiException.badRequest("INVALID_SECTOR", "Ce secteur n'est pas actif.");
        }
        Activity activity = activityRepository.findById(request.activityId())
                .orElseThrow(() -> ApiException.badRequest("INVALID_ACTIVITY", "Activité introuvable."));
        if (!activity.isActive() || !activity.getSector().getId().equals(sector.getId())) {
            throw ApiException.badRequest("INVALID_ACTIVITY", "Cette activité n'appartient pas au secteur sélectionné.");
        }
        InvestmentProject project = projectRepository.findById(request.investmentProjectId())
                .orElseThrow(() -> ApiException.badRequest("INVALID_PROJECT", "Projet d'investissement introuvable."));
        if (!project.isActive() || !project.getActivity().getId().equals(activity.getId())) {
            throw ApiException.badRequest("INVALID_PROJECT", "Ce projet n'appartient pas à l'activité sélectionnée.");
        }
        var land = landTypeRepository.findById(request.landTypeId())
                .orElseThrow(() -> ApiException.badRequest("INVALID_LAND_TYPE", "Type de foncier introuvable."));
        if (!land.isActive()) {
            throw ApiException.badRequest("INVALID_LAND_TYPE", "Ce type de foncier n'est pas actif.");
        }
        var nationality = nationalityRepository.findById(request.nationalityId())
                .orElseThrow(() -> ApiException.badRequest("INVALID_NATIONALITY", "Nationalité introuvable."));
        if (!nationality.isActive()) {
            throw ApiException.badRequest("INVALID_NATIONALITY", "Cette nationalité n'est pas active.");
        }

        Scenario scenario = scenarioRepository
                .findByActivityIdAndInvestmentProjectIdAndLandTypeIdAndNationalityId(
                        activity.getId(), project.getId(), land.getId(), nationality.getId())
                .filter(Scenario::isActive)
                .orElseThrow(() -> ApiException.notFound(
                        "SCENARIO_NOT_FOUND",
                        "Ce parcours d’investissement n’est pas disponible pour la combinaison sélectionnée."));

        List<ScenarioAuthorization> steps =
                scenarioAuthorizationRepository.findByScenarioIdOrderByStepOrderAsc(scenario.getId()).stream()
                        .filter(this::isStepVisiblePublicly)
                        .toList();
        if (steps.isEmpty()) {
            throw ApiException.notFound(
                    "PARCOURS_UNAVAILABLE",
                    "Ce parcours d’investissement n’est pas disponible : aucune autorisation active n’est associée à ce scénario.");
        }
        int totalDays = steps.stream()
                .mapToInt(s -> s.getAuthorization().getDurationDays())
                .sum();

        SimulationSummary summary = new SimulationSummary(
                scenario.getId(),
                scenario.getExcelCode(),
                sector.getName(),
                activity.getName(),
                project.getName(),
                land.getName(),
                nationality.getName(),
                steps.size(),
                totalDays);

        List<SimulationStep> journey = new ArrayList<>();
        for (int i = 0; i < steps.size(); i++) {
            journey.add(toStep(steps.get(i), i + 1));
        }
        List<String> links = scenario.getLinks().stream().map(ScenarioLink::getUrl).toList();
        return new SimulationResponse(summary, journey, links);
    }

    /** Hide inactive authorizations / administrations from the public journey. */
    private boolean isStepVisiblePublicly(ScenarioAuthorization step) {
        AuthorizationEntity authorization = step.getAuthorization();
        if (authorization == null || !authorization.isActive()) {
            return false;
        }
        var admin = authorization.getAdministration();
        return admin != null && admin.isActive();
    }

    private SimulationStep toStep(ScenarioAuthorization step, int displayOrder) {
        AuthorizationEntity authorization = step.getAuthorization();
        List<String> docs = authorization.getDocuments().stream()
                .map(AuthorizationDocument::getDocument)
                .filter(d -> d != null && d.isActive())
                .map(d -> d.getName())
                .toList();
        var admin = authorization.getAdministration();
        return new SimulationStep(
                displayOrder,
                authorization.getName(),
                admin.getName(),
                admin.getType(),
                admin.getDescription(),
                authorization.getMission(),
                authorization.getAddress(),
                authorization.getPhone(),
                authorization.getEmail(),
                authorization.getDurationDays(),
                step.getDescription(),
                docs,
                authorization.getUrl());
    }
}

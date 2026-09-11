package ma.gov.invest.pfe.parcours.simulation.controller;

import ma.gov.invest.pfe.parcours.activity.dto.ActivityResponse;
import ma.gov.invest.pfe.parcours.activity.repository.ActivityRepository;
import ma.gov.invest.pfe.parcours.common.dto.NamedResource;
import ma.gov.invest.pfe.parcours.landtype.repository.LandTypeRepository;
import ma.gov.invest.pfe.parcours.nationality.repository.NationalityRepository;
import ma.gov.invest.pfe.parcours.project.dto.ProjectResponse;
import ma.gov.invest.pfe.parcours.project.repository.InvestmentProjectRepository;
import ma.gov.invest.pfe.parcours.sector.dto.SectorResponse;
import ma.gov.invest.pfe.parcours.sector.repository.SectorRepository;
import ma.gov.invest.pfe.parcours.simulation.dto.SimulationRequest;
import ma.gov.invest.pfe.parcours.simulation.dto.SimulationResponse;
import ma.gov.invest.pfe.parcours.simulation.service.SimulationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/parcours")
@Transactional(readOnly = true)
public class PublicSimulatorController {

    private final SectorRepository sectorRepository;
    private final ActivityRepository activityRepository;
    private final InvestmentProjectRepository projectRepository;
    private final LandTypeRepository landTypeRepository;
    private final NationalityRepository nationalityRepository;
    private final SimulationService simulationService;

    public PublicSimulatorController(
            SectorRepository sectorRepository,
            ActivityRepository activityRepository,
            InvestmentProjectRepository projectRepository,
            LandTypeRepository landTypeRepository,
            NationalityRepository nationalityRepository,
            SimulationService simulationService) {
        this.sectorRepository = sectorRepository;
        this.activityRepository = activityRepository;
        this.projectRepository = projectRepository;
        this.landTypeRepository = landTypeRepository;
        this.nationalityRepository = nationalityRepository;
        this.simulationService = simulationService;
    }

    @GetMapping("/sectors")
    public List<SectorResponse> sectors() {
        return sectorRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(s -> new SectorResponse(s.getId(), s.getName(), s.getDescription(), s.isActive()))
                .toList();
    }

    @GetMapping("/sectors/{sectorId}/activities")
    public List<ActivityResponse> activities(@PathVariable Long sectorId) {
        return activityRepository.findBySectorIdAndActiveTrueOrderByNameAsc(sectorId).stream()
                .map(a -> new ActivityResponse(
                        a.getId(),
                        a.getName(),
                        a.getDescription(),
                        a.getSector().getId(),
                        a.getSector().getName(),
                        a.isActive()))
                .toList();
    }

    @GetMapping("/activities/{activityId}/projects")
    public List<ProjectResponse> projects(@PathVariable Long activityId) {
        return projectRepository.findByActivityIdAndActiveTrueOrderByNameAsc(activityId).stream()
                .map(p -> new ProjectResponse(
                        p.getId(),
                        p.getName(),
                        p.getDescription(),
                        p.getActivity().getId(),
                        p.getActivity().getName(),
                        p.getActivity().getSector().getId(),
                        p.getActivity().getSector().getName(),
                        p.isActive()))
                .toList();
    }

    @GetMapping("/land-types")
    public List<NamedResource> landTypes() {
        return landTypeRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(l -> new NamedResource(l.getId(), l.getName(), l.getDescription(), l.isActive()))
                .toList();
    }

    @GetMapping("/nationalities")
    public List<NamedResource> nationalities() {
        return nationalityRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(n -> new NamedResource(n.getId(), n.getName(), n.getDescription(), n.isActive()))
                .toList();
    }

    @PostMapping("/simulations")
    public SimulationResponse simulate(@Valid @RequestBody SimulationRequest request) {
        return simulationService.simulate(request);
    }
}

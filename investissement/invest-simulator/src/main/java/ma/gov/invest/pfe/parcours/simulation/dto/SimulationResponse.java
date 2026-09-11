package ma.gov.invest.pfe.parcours.simulation.dto;

import java.util.List;

public record SimulationResponse(SimulationSummary summary, List<SimulationStep> journey, List<String> usefulLinks) {}

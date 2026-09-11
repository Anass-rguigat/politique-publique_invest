package ma.gov.invest.pfe.parcours.simulation.dto;

public record SimulationSummary(
        Long scenarioId,
        String excelCode,
        String sector,
        String activity,
        String investmentProject,
        String landType,
        String nationality,
        int authorizationCount,
        int totalDurationDays) {}

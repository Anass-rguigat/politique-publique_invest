package ma.gov.invest.pfe.parcours.scenario.dto;

public record ScenarioListItem(
        Long id,
        String excelCode,
        String sectorName,
        String activityName,
        String projectName,
        String landTypeName,
        String nationalityName,
        int stepCount,
        boolean active) {}

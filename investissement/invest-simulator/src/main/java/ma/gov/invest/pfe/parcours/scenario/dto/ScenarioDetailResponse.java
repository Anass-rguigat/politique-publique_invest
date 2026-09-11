package ma.gov.invest.pfe.parcours.scenario.dto;

import java.util.List;

public record ScenarioDetailResponse(
        Long id,
        String excelCode,
        Long sectorId,
        Long activityId,
        Long investmentProjectId,
        Long landTypeId,
        Long nationalityId,
        String sectorName,
        String activityName,
        String projectName,
        String landTypeName,
        String nationalityName,
        boolean active,
        List<String> usefulLinks,
        List<ScenarioStepResponse> steps) {}

package ma.gov.invest.pfe.parcours.scenario.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;

public record ScenarioUpsertRequest(
        String excelCode,
        @NotNull Long sectorId,
        @NotNull Long activityId,
        @NotNull Long investmentProjectId,
        @NotNull Long landTypeId,
        @NotNull Long nationalityId,
        Boolean active,
        List<String> usefulLinks) {}

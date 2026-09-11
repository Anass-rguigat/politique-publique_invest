package ma.gov.invest.pfe.parcours.scenario.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ScenarioStepUpsertRequest(
        @NotNull Long authorizationId,
        @NotNull @Min(1) Integer stepOrder,
        @Min(1) Integer durationDays,
        String description) {}

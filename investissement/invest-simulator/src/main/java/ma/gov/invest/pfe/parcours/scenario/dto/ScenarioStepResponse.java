package ma.gov.invest.pfe.parcours.scenario.dto;

public record ScenarioStepResponse(
        Long id, int stepOrder, Long authorizationId, String authorizationName, int durationDays, String description) {}

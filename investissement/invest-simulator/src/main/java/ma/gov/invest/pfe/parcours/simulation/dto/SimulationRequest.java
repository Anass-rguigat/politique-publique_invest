package ma.gov.invest.pfe.parcours.simulation.dto;

import jakarta.validation.constraints.NotNull;

public record SimulationRequest(
        @NotNull(message = "Le secteur est obligatoire") Long sectorId,
        @NotNull(message = "L'activité est obligatoire") Long activityId,
        @NotNull(message = "Le projet d'investissement est obligatoire") Long investmentProjectId,
        @NotNull(message = "Le type de foncier est obligatoire") Long landTypeId,
        @NotNull(message = "La nationalité est obligatoire") Long nationalityId) {}

package ma.gov.invest.pfe.parcours.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectUpsertRequest(
        @NotBlank(message = "Le nom est obligatoire") @Size(max = 180) String name,
        @Size(max = 1000) String description,
        @NotNull(message = "L'activité est obligatoire") Long activityId,
        Boolean active) {}

package ma.gov.invest.pfe.parcours.activity.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ActivityUpsertRequest(
        @NotBlank(message = "Le nom est obligatoire") @Size(max = 180) String name,
        @Size(max = 1000) String description,
        @NotNull(message = "Le secteur est obligatoire") Long sectorId,
        Boolean active) {}

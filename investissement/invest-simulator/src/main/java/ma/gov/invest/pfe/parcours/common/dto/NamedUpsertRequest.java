package ma.gov.invest.pfe.parcours.common.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NamedUpsertRequest(
        @NotBlank(message = "Le nom est obligatoire") @Size(max = 180) String name,
        @Size(max = 1000) String description,
        Boolean active) {}

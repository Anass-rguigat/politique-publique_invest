package ma.gov.invest.pfe.parcours.administration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdministrationUpsertRequest(
        @NotBlank(message = "Le nom est obligatoire") @Size(max = 255) String name,
        @Size(max = 80) String type,
        @Size(max = 1000) String description,
        Boolean active) {}

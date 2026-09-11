package ma.gov.invest.pfe.parcours.authorization.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record AuthorizationUpsertRequest(
        @NotBlank(message = "Le nom est obligatoire") @Size(max = 255) String name,
        @NotNull(message = "L'administration est obligatoire") Long administrationId,
        @NotNull @Min(value = 1, message = "Le délai doit être positif") Integer durationDays,
        @Size(max = 500) String url,
        @Size(max = 2000) String mission,
        @Size(max = 1000) String address,
        @Size(max = 500) String phone,
        @Size(max = 255) String email,
        List<Long> documentIds,
        Boolean active) {}

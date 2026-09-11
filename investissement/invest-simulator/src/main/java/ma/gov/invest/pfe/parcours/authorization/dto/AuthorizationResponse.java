package ma.gov.invest.pfe.parcours.authorization.dto;

import java.util.List;

public record AuthorizationResponse(
        Long id,
        String name,
        Long administrationId,
        String administrationName,
        int durationDays,
        String url,
        String mission,
        String address,
        String phone,
        String email,
        boolean active,
        List<Long> documentIds,
        List<String> documentNames) {}

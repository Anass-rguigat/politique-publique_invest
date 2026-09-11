package ma.gov.invest.pfe.parcours.simulation.dto;

import java.util.List;

public record SimulationStep(
        int stepOrder,
        String authorizationName,
        String administration,
        String administrationType,
        String administrationDescription,
        String authorizationMission,
        String authorizationAddress,
        String authorizationPhone,
        String authorizationEmail,
        int durationDays,
        String description,
        List<String> requiredDocuments,
        String url) {}

package ma.gov.invest.pfe.parcours.admin.dto;

public record DashboardStats(
        long sectors,
        long activities,
        long projects,
        long scenarios,
        long authorizations,
        long administrations,
        long documents,
        long landTypes,
        long nationalities,
        long journeySteps) {}

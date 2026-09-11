package ma.gov.invest.pfe.parcours.project.dto;

public record ProjectResponse(
        Long id,
        String name,
        String description,
        Long activityId,
        String activityName,
        Long sectorId,
        String sectorName,
        boolean active) {}

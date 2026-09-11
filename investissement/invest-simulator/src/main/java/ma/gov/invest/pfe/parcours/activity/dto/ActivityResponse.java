package ma.gov.invest.pfe.parcours.activity.dto;

public record ActivityResponse(
        Long id, String name, String description, Long sectorId, String sectorName, boolean active) {}

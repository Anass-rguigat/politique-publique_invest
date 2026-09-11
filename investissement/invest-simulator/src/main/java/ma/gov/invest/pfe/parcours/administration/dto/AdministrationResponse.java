package ma.gov.invest.pfe.parcours.administration.dto;

public record AdministrationResponse(
        Long id, String name, String type, String description, boolean active) {}

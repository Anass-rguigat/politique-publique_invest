package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.Projet;

public interface ProjetService extends EntityService<Projet> {

    Map<String, Object> findPublishedPage(int offset, int limit, String regionId, String sectorId,
        String palierInv, String palierEmp, String search);

    List<Map<String, Object>> findPublishedBySector(String sectorId);

    List<Map<String, Object>> findPublishedByRegion(String regionId);

    long countBySector(String sectorId);

    long countByRegion(String regionId);

    Map<String, Object> opportunitesStats();

    Map<String, Object> opportunitesHero();

    /** Secteurs actually used by at least one published projet (for Opportunités filter). */
    List<Map<String, Object>> findSecteursUsedByPublishedProjets();
}

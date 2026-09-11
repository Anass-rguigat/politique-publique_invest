package ma.gov.invest.pfe.dto;

import java.util.LinkedHashMap;
import java.util.Map;

import lombok.Builder;
import lombok.Getter;

/** Catalog-side counters for the admin dashboard aggregation. */
@Getter
@Builder
public class CatalogDashboardStatsDto {
    private long projetsTotal;
    private long projetsPublished;
    private long regionsTotal;
    private long regionsPublished;
    private long secteursTotal;
    private long secteursPublished;
    private long provincesTotal;
    private long provincesPublished;
    private long branchesTotal;
    private long activitesTotal;
    private long mecanismesTotal;
    private long mecanismesPublished;
    private long partenairesTotal;
    private long partenairesPublished;
    private long fichesRegions;
    private long fichesSecteurs;
    private long organisationsTotal;
    private long metiersAvenirTotal;

    public Map<String, Long> asMap() {
        Map<String, Long> m = new LinkedHashMap<>();
        m.put("projetsTotal", projetsTotal);
        m.put("projetsPublished", projetsPublished);
        m.put("regionsTotal", regionsTotal);
        m.put("regionsPublished", regionsPublished);
        m.put("secteursTotal", secteursTotal);
        m.put("secteursPublished", secteursPublished);
        m.put("provincesTotal", provincesTotal);
        m.put("provincesPublished", provincesPublished);
        m.put("branchesTotal", branchesTotal);
        m.put("activitesTotal", activitesTotal);
        m.put("mecanismesTotal", mecanismesTotal);
        m.put("mecanismesPublished", mecanismesPublished);
        m.put("partenairesTotal", partenairesTotal);
        m.put("partenairesPublished", partenairesPublished);
        m.put("fichesRegions", fichesRegions);
        m.put("fichesSecteurs", fichesSecteurs);
        m.put("organisationsTotal", organisationsTotal);
        m.put("metiersAvenirTotal", metiersAvenirTotal);
        return m;
    }
}

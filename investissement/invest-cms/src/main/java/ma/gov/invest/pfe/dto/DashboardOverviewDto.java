package ma.gov.invest.pfe.dto;

import java.time.Instant;
import java.util.Map;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DashboardOverviewDto {
    private Instant generatedAt;

    private long usersCount;
    private long projetsCount;
    private long projetsPublished;
    private long regionsCount;
    private long regionsPublished;
    private long secteursCount;
    private long secteursPublished;
    private long accordsCount;
    private long accordsPublished;
    private long provincesCount;
    private long provincesPublished;
    private long branchesCount;
    private long activitesCount;
    private long pageContentsCount;

    private long eservicesCount;
    private long eservicesPublished;
    private long infrastructuresCount;
    private long infrastructuresPublished;
    private long solutionsBancairesCount;
    private long solutionsBancairesPublished;
    private long mecanismesCount;
    private long mecanismesPublished;
    private long partenairesCount;
    private long partenairesPublished;
    private long proceduresCount;
    private long rapportsCount;
    private long paysCount;
    private long fichesRegionsCount;
    private long fichesSecteursCount;
    private long organisationsCount;
    private long metiersAvenirCount;
    private long regionEnChiffresCount;

    private Map<String, Long> contentByType;
    private UsersSummaryDto users;
}

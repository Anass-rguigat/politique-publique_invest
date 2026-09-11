package ma.gov.invest.pfe.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DashboardOverviewDto {
    private Instant generatedAt;
    private long usersCount;
    private long projetsCount;
    private long regionsCount;
    private long secteursCount;
    private long accordsCount;
    private long provincesCount;
    private long branchesCount;
    private long activitesCount;
    private long pageContentsCount;
    private Map<String, Long> contentByType;
    private UsersSummaryDto users;
    private List<RecentActivityDto> recentActivity;
}

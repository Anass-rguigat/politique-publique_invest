package ma.gov.micepp.ims.admin.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;
import java.util.Map;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DashboardOverviewResponse {

    String generatedAt;
    ExecutiveBrief executiveBrief;
    List<AttentionItem> attentionItems;
    List<PlatformDomain> platformDomains;
    ActivityPulse activityPulse;
    UsersSummary users;
    DepartmentsSummary departments;
    PolitiquesSummary politiques;
    SubmissionsSummary submissions;
    IndicateursSummary indicateurs;
    PortalContentSummary portalContent;
    ObservatoireSummary observatoire;
    AuditSummary audit;
    NotificationsSummary notifications;
    List<RecentActivityItem> recentActivity;

    @Value
    @Builder
    public static class ExecutiveBrief {
        String health;
        String healthLabel;
        List<String> lines;
        Integer attentionCount;
    }

    @Value
    @Builder
    public static class AttentionItem {
        String severity;
        String category;
        String categoryLabel;
        String title;
        String detail;
        String link;
        Integer count;
    }

    @Value
    @Builder
    public static class PlatformDomain {
        String key;
        String name;
        String description;
        String status;
        String statusLabel;
        String link;
        List<DomainIndicator> indicators;
    }

    @Value
    @Builder
    public static class DomainIndicator {
        String label;
        Integer value;
        Boolean alert;
    }

    @Value
    @Builder
    public static class ActivityPulse {
        Integer total;
        Map<String, Integer> byCategory;
        List<DailyCount> daily;
    }

    @Value
    @Builder
    public static class DailyCount {
        String date;
        Integer count;
    }

    @Value
    @Builder
    public static class UsersSummary {
        Integer total;
        Integer active;
        Map<String, Long> byRole;
    }

    @Value
    @Builder
    public static class DepartmentsSummary {
        Integer active;
        Integer archived;
    }

    @Value
    @Builder
    public static class PolitiquesSummary {
        Integer active;
        Integer archived;
    }

    @Value
    @Builder
    public static class SubmissionsSummary {
        SubmissionTotals totals;
        List<SubmissionModule> modules;
        PublishableSummary publishable;
    }

    @Value
    @Builder
    public static class SubmissionTotals {
        Integer total;
        Integer inReview;
        Integer validated;
        Integer rejected;
        Integer published;
    }

    @Value
    @Builder
    public static class SubmissionModule {
        String key;
        String label;
        String listPath;
        Integer total;
        Integer inReview;
        Integer validated;
        Integer rejected;
        Integer published;
    }

    @Value
    @Builder
    public static class PublishableSummary {
        Integer published;
        Integer validatedReady;
        List<SubmissionModule> modules;
    }

    @Value
    @Builder
    public static class IndicateursSummary {
        Integer total;
        Integer draft;
        Integer inReview;
        Integer rejected;
        Integer validated;
        Integer published;
        String listPath;
    }

    @Value
    @Builder
    public static class PortalContentSummary {
        Integer configuredPages;
        String listPath;
        List<PortalPageItem> pages;
    }

    @Value
    @Builder
    public static class PortalPageItem {
        String pageKey;
        String updatedAt;
    }

    @Value
    @Builder
    public static class ObservatoireSummary {
        ObservatoireTotals totals;
        List<ObsModule> modules;
    }

    @Value
    @Builder
    public static class ObservatoireTotals {
        Integer policiesActive;
        Integer domains;
        Integer ministries;
        Integer referenceYears;
        Integer portalNews;
        Integer cartographyDomains;
        Integer interdependenceMatrices;
        Integer stakeholderMatrices;
        Integer riskMatrices;
        Integer portalPages;
    }

    @Value
    @Builder
    public static class ObsModule {
        String key;
        String label;
        String listPath;
        Integer count;
    }

    @Value
    @Builder
    public static class AuditSummary {
        Integer last7Days;
        Integer total;
        Integer failedLogins7Days;
    }

    @Value
    @Builder
    public static class NotificationsSummary {
        Integer pending;
    }

    @Value
    @Builder
    public static class RecentActivityItem {
        Integer id;
        String action;
        String entityType;
        String entityId;
        String timestamp;
        String username;
        String fullName;
        Map<String, Object> meta;
        String category;
        String categoryLabel;
    }
}

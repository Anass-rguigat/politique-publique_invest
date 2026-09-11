package ma.gov.micepp.ims.admin.service.impl;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.LongSupplier;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.ActivityPulse;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.AttentionItem;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.AuditSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.DailyCount;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.DepartmentsSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.DomainIndicator;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.ExecutiveBrief;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.IndicateursSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.NotificationsSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.ObsModule;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.ObservatoireSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.ObservatoireTotals;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.PlatformDomain;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.PolitiquesSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.PortalContentSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.PortalPageItem;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.PublishableSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.RecentActivityItem;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.SubmissionModule;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.SubmissionTotals;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.SubmissionsSummary;
import ma.gov.micepp.ims.admin.dto.DashboardOverviewResponse.UsersSummary;
import ma.gov.micepp.ims.admin.repository.ChecklistAdoptionSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.EvaluationNoteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.FormalisationSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.InterdependanceSubmissionRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsCartographyNodeRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsDomainRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsMinistryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyInterdependenceEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRiskEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyStakeholderEntryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPortalNewsItemRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPortalPageContentRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsReferenceYearRepository;
import ma.gov.micepp.ims.admin.repository.PartiePrenanteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.PolitiquePubliqueRepository;
import ma.gov.micepp.ims.admin.repository.ProblematiqueSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.RisqueSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.ValidationCadrageSubmissionRepository;
import ma.gov.micepp.ims.admin.service.AdminDashboardService;
import ma.gov.micepp.ims.audit.repository.AuditLogRepository;
import ma.gov.micepp.ims.common.exception.ForbiddenException;
import ma.gov.micepp.ims.common.security.RbacService;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.common.util.DateTimeUtil;
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.domain.constants.ObsIndicatorStatus;
import ma.gov.micepp.ims.domain.entity.AuditLog;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPortalPageContent;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.repository.NotificationRepository;
import ma.gov.micepp.ims.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private static final Set<String> PUBLISHABLE_MODULE_KEYS = Set.of(
            "phase1:interdependances", "phase1:parties-prenantes", "phase1:risques");

    private static final Set<String> SECURITY_ACTIONS = Set.of(
            "login", "login_failed", "logout", "token_rotation", "refresh_token_replay");

    private static final Map<String, String> CATEGORY_LABELS = Map.of(
            "cncpp", "CNCPP",
            "observatoire", "CMS",
            "security", "Sécurité",
            "user", "Utilisateurs",
            "department", "Départements",
            "notification", "Notifications");

    private static final List<String> ACTIVITY_CATEGORY_ORDER =
            List.of("cncpp", "observatoire", "user", "department", "notification", "security");

    private final SecurityUtils securityUtils;
    private final RbacService rbacService;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PolitiquePubliqueRepository politiquePubliqueRepository;
    private final InterdependanceSubmissionRepository interdependanceSubmissionRepository;
    private final PartiePrenanteSubmissionRepository partiePrenanteSubmissionRepository;
    private final RisqueSubmissionRepository risqueSubmissionRepository;
    private final ValidationCadrageSubmissionRepository validationCadrageSubmissionRepository;
    private final ProblematiqueSubmissionRepository problematiqueSubmissionRepository;
    private final EvaluationNoteSubmissionRepository evaluationNoteSubmissionRepository;
    private final FormalisationSubmissionRepository formalisationSubmissionRepository;
    private final ChecklistAdoptionSubmissionRepository checklistAdoptionSubmissionRepository;
    private final NotificationRepository notificationRepository;
    private final ObsPortalPageContentRepository obsPortalPageContentRepository;
    private final ObsPolicyRepository obsPolicyRepository;
    private final ObsDomainRepository obsDomainRepository;
    private final ObsMinistryRepository obsMinistryRepository;
    private final ObsReferenceYearRepository obsReferenceYearRepository;
    private final ObsPortalNewsItemRepository obsPortalNewsItemRepository;
    private final ObsCartographyNodeRepository obsCartographyNodeRepository;
    private final ObsPolicyInterdependenceEntryRepository obsPolicyInterdependenceEntryRepository;
    private final ObsPolicyStakeholderEntryRepository obsPolicyStakeholderEntryRepository;
    private final ObsPolicyRiskEntryRepository obsPolicyRiskEntryRepository;
    private final AuditLogRepository auditLogRepository;

    public AdminDashboardServiceImpl(
            SecurityUtils securityUtils,
            RbacService rbacService,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            PolitiquePubliqueRepository politiquePubliqueRepository,
            InterdependanceSubmissionRepository interdependanceSubmissionRepository,
            PartiePrenanteSubmissionRepository partiePrenanteSubmissionRepository,
            RisqueSubmissionRepository risqueSubmissionRepository,
            ValidationCadrageSubmissionRepository validationCadrageSubmissionRepository,
            ProblematiqueSubmissionRepository problematiqueSubmissionRepository,
            EvaluationNoteSubmissionRepository evaluationNoteSubmissionRepository,
            FormalisationSubmissionRepository formalisationSubmissionRepository,
            ChecklistAdoptionSubmissionRepository checklistAdoptionSubmissionRepository,
            NotificationRepository notificationRepository,
            ObsPortalPageContentRepository obsPortalPageContentRepository,
            ObsPolicyRepository obsPolicyRepository,
            ObsDomainRepository obsDomainRepository,
            ObsMinistryRepository obsMinistryRepository,
            ObsReferenceYearRepository obsReferenceYearRepository,
            ObsPortalNewsItemRepository obsPortalNewsItemRepository,
            ObsCartographyNodeRepository obsCartographyNodeRepository,
            ObsPolicyInterdependenceEntryRepository obsPolicyInterdependenceEntryRepository,
            ObsPolicyStakeholderEntryRepository obsPolicyStakeholderEntryRepository,
            ObsPolicyRiskEntryRepository obsPolicyRiskEntryRepository,
            AuditLogRepository auditLogRepository) {
        this.securityUtils = securityUtils;
        this.rbacService = rbacService;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.politiquePubliqueRepository = politiquePubliqueRepository;
        this.interdependanceSubmissionRepository = interdependanceSubmissionRepository;
        this.partiePrenanteSubmissionRepository = partiePrenanteSubmissionRepository;
        this.risqueSubmissionRepository = risqueSubmissionRepository;
        this.validationCadrageSubmissionRepository = validationCadrageSubmissionRepository;
        this.problematiqueSubmissionRepository = problematiqueSubmissionRepository;
        this.evaluationNoteSubmissionRepository = evaluationNoteSubmissionRepository;
        this.formalisationSubmissionRepository = formalisationSubmissionRepository;
        this.checklistAdoptionSubmissionRepository = checklistAdoptionSubmissionRepository;
        this.notificationRepository = notificationRepository;
        this.obsPortalPageContentRepository = obsPortalPageContentRepository;
        this.obsPolicyRepository = obsPolicyRepository;
        this.obsDomainRepository = obsDomainRepository;
        this.obsMinistryRepository = obsMinistryRepository;
        this.obsReferenceYearRepository = obsReferenceYearRepository;
        this.obsPortalNewsItemRepository = obsPortalNewsItemRepository;
        this.obsCartographyNodeRepository = obsCartographyNodeRepository;
        this.obsPolicyInterdependenceEntryRepository = obsPolicyInterdependenceEntryRepository;
        this.obsPolicyStakeholderEntryRepository = obsPolicyStakeholderEntryRepository;
        this.obsPolicyRiskEntryRepository = obsPolicyRiskEntryRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardOverviewResponse dashboardOverview() {
        User user = securityUtils.currentUser();
        securityUtils.assertActiveActor(user);
        if (!rbacService.isAdmin(user)) {
            throw new ForbiddenException("Tableau de bord réservé aux administrateurs.");
        }

        int usersActive = (int) userRepository.countByActiveTrue();
        int usersTotal = (int) userRepository.count();
        Map<String, Long> usersByRole = new LinkedHashMap<>();
        for (Object[] row : userRepository.countActiveUsersByRole()) {
            usersByRole.put((String) row[0], (Long) row[1]);
        }

        int departmentsActive = (int) departmentRepository.countByArchivedFalse();
        int departmentsArchived = (int) departmentRepository.countByArchivedTrue();
        int politiquesActive = (int) politiquePubliqueRepository.countByDeletedAtIsNull();
        int politiquesArchived = (int) politiquePubliqueRepository.countByDeletedAtIsNotNull();

        List<SubmissionModule> submissionModules = new ArrayList<>();
        SubmissionTotals submissionTotals = SubmissionTotals.builder()
                .total(0)
                .inReview(0)
                .validated(0)
                .rejected(0)
                .published(0)
                .build();
        int publishReadyCount = 0;

        List<SubmissionModuleSpec> specs = List.of(
                new SubmissionModuleSpec(
                        "phase1:interdependances",
                        "Interdépendances",
                        "/ims/cncpp/phase1/interdependances/list",
                        interdependanceSubmissionRepository::countByDeletedAtIsNull,
                        () -> interdependanceSubmissionRepository.countByDeletedAtIsNullAndStatus("in_review"),
                        () -> interdependanceSubmissionRepository.countByDeletedAtIsNullAndStatus("validated"),
                        () -> interdependanceSubmissionRepository.countByDeletedAtIsNullAndStatus("rejected"),
                        () -> interdependanceSubmissionRepository.countByDeletedAtIsNullAndStatus("published")),
                new SubmissionModuleSpec(
                        "phase1:parties-prenantes",
                        "Parties prenantes",
                        "/ims/cncpp/phase1/parties-prenantes/list",
                        partiePrenanteSubmissionRepository::countByDeletedAtIsNull,
                        () -> partiePrenanteSubmissionRepository.countByDeletedAtIsNullAndStatus("in_review"),
                        () -> partiePrenanteSubmissionRepository.countByDeletedAtIsNullAndStatus("validated"),
                        () -> partiePrenanteSubmissionRepository.countByDeletedAtIsNullAndStatus("rejected"),
                        () -> partiePrenanteSubmissionRepository.countByDeletedAtIsNullAndStatus("published")),
                new SubmissionModuleSpec(
                        "phase1:risques",
                        "Risques",
                        "/ims/cncpp/phase1/risques/list",
                        risqueSubmissionRepository::countByDeletedAtIsNull,
                        () -> risqueSubmissionRepository.countByDeletedAtIsNullAndStatus("in_review"),
                        () -> risqueSubmissionRepository.countByDeletedAtIsNullAndStatus("validated"),
                        () -> risqueSubmissionRepository.countByDeletedAtIsNullAndStatus("rejected"),
                        () -> risqueSubmissionRepository.countByDeletedAtIsNullAndStatus("published")),
                new SubmissionModuleSpec(
                        "phase1:validation-cadrage",
                        "Validation cadrage",
                        "/ims/cncpp/phase1/validation/list",
                        validationCadrageSubmissionRepository::countByDeletedAtIsNull,
                        () -> validationCadrageSubmissionRepository.countByDeletedAtIsNullAndStatus("in_review"),
                        () -> validationCadrageSubmissionRepository.countByDeletedAtIsNullAndStatus("validated"),
                        () -> validationCadrageSubmissionRepository.countByDeletedAtIsNullAndStatus("rejected"),
                        () -> validationCadrageSubmissionRepository.countByDeletedAtIsNullAndStatus("published")),
                new SubmissionModuleSpec(
                        "phase1:problematiques",
                        "Problématiques",
                        "/ims/cncpp/phase1/problematiques-et-objectifs/list",
                        problematiqueSubmissionRepository::countByDeletedAtIsNull,
                        () -> problematiqueSubmissionRepository.countByDeletedAtIsNullAndStatus("in_review"),
                        () -> problematiqueSubmissionRepository.countByDeletedAtIsNullAndStatus("validated"),
                        () -> problematiqueSubmissionRepository.countByDeletedAtIsNullAndStatus("rejected"),
                        () -> problematiqueSubmissionRepository.countByDeletedAtIsNullAndStatus("published")),
                new SubmissionModuleSpec(
                        "phase2:evaluation-note",
                        "Évaluation ex ante",
                        "/ims/cncpp/phase2/evaluation-note/list",
                        evaluationNoteSubmissionRepository::countByDeletedAtIsNull,
                        () -> evaluationNoteSubmissionRepository.countByDeletedAtIsNullAndStatus("in_review"),
                        () -> evaluationNoteSubmissionRepository.countByDeletedAtIsNullAndStatus("validated"),
                        () -> evaluationNoteSubmissionRepository.countByDeletedAtIsNullAndStatus("rejected"),
                        () -> evaluationNoteSubmissionRepository.countByDeletedAtIsNullAndStatus("published")),
                new SubmissionModuleSpec(
                        "phase2:formalisation-ex-ante",
                        "Formalisation ex ante",
                        "/ims/cncpp/phase2/formalisation-ex-ante/list",
                        formalisationSubmissionRepository::countByDeletedAtIsNull,
                        () -> formalisationSubmissionRepository.countByDeletedAtIsNullAndStatus("in_review"),
                        () -> formalisationSubmissionRepository.countByDeletedAtIsNullAndStatus("validated"),
                        () -> formalisationSubmissionRepository.countByDeletedAtIsNullAndStatus("rejected"),
                        () -> formalisationSubmissionRepository.countByDeletedAtIsNullAndStatus("published")),
                new SubmissionModuleSpec(
                        "phase3:checklist-adoption",
                        "Checklist adoption",
                        "/ims/cncpp/phase3/checklist-adoption/list",
                        checklistAdoptionSubmissionRepository::countByDeletedAtIsNull,
                        () -> checklistAdoptionSubmissionRepository.countByDeletedAtIsNullAndStatus("in_review"),
                        () -> checklistAdoptionSubmissionRepository.countByDeletedAtIsNullAndStatus("validated"),
                        () -> checklistAdoptionSubmissionRepository.countByDeletedAtIsNullAndStatus("rejected"),
                        () -> checklistAdoptionSubmissionRepository.countByDeletedAtIsNullAndStatus("published")));

        int total = 0;
        int inReview = 0;
        int validated = 0;
        int rejected = 0;
        int published = 0;
        for (SubmissionModuleSpec spec : specs) {
            SubmissionModule module = spec.toModule();
            submissionModules.add(module);
            total += module.getTotal();
            inReview += module.getInReview();
            validated += module.getValidated();
            rejected += module.getRejected();
            published += module.getPublished();
            if (PUBLISHABLE_MODULE_KEYS.contains(spec.key())) {
                publishReadyCount += module.getValidated();
            }
        }
        submissionTotals = SubmissionTotals.builder()
                .total(total)
                .inReview(inReview)
                .validated(validated)
                .rejected(rejected)
                .published(published)
                .build();

        int notificationsPending = notificationRepository.findValidatorNotifications(false).size();
        PortalContentSummary portalContent = portalContentOverview();
        ObservatoireSummary observatoire = observatoireOverview(portalContent.getConfiguredPages());
        IndicateursSummary indicateurs = indicateursOverview();
        AuditSummary audit = auditSummary();
        ActivityPulse activityPulse = activityPulse();

        List<AttentionItem> attentionItems = attentionItems(
                notificationsPending,
                submissionTotals,
                audit.getFailedLogins7Days(),
                submissionTotals.getRejected(),
                indicateurs,
                publishReadyCount);

        List<PlatformDomain> platformDomains = platformDomains(
                politiquesActive,
                submissionTotals,
                observatoire.getTotals(),
                indicateurs,
                usersActive,
                departmentsActive,
                audit.getLast7Days());

        ExecutiveBrief executiveBrief = executiveBrief(
                usersActive,
                departmentsActive,
                submissionTotals,
                observatoire.getTotals(),
                indicateurs,
                audit.getLast7Days(),
                attentionItems);

        List<RecentActivityItem> recentActivity = recentActivity();

        List<SubmissionModule> publishableModules = submissionModules.stream()
                .filter(m -> PUBLISHABLE_MODULE_KEYS.contains(m.getKey()))
                .toList();
        int publishablePublished = publishableModules.stream().mapToInt(SubmissionModule::getPublished).sum();

        return DashboardOverviewResponse.builder()
                .generatedAt(DateTimeUtil.toIso(Instant.now()))
                .executiveBrief(executiveBrief)
                .attentionItems(attentionItems)
                .platformDomains(platformDomains)
                .activityPulse(activityPulse)
                .users(UsersSummary.builder()
                        .total(usersTotal)
                        .active(usersActive)
                        .byRole(usersByRole)
                        .build())
                .departments(DepartmentsSummary.builder()
                        .active(departmentsActive)
                        .archived(departmentsArchived)
                        .build())
                .politiques(PolitiquesSummary.builder()
                        .active(politiquesActive)
                        .archived(politiquesArchived)
                        .build())
                .submissions(SubmissionsSummary.builder()
                        .totals(submissionTotals)
                        .modules(submissionModules)
                        .publishable(PublishableSummary.builder()
                                .published(publishablePublished)
                                .validatedReady(publishReadyCount)
                                .modules(publishableModules)
                                .build())
                        .build())
                .indicateurs(indicateurs)
                .portalContent(portalContent)
                .observatoire(observatoire)
                .audit(audit)
                .notifications(NotificationsSummary.builder().pending(notificationsPending).build())
                .recentActivity(recentActivity)
                .build();
    }

    private IndicateursSummary indicateursOverview() {
        Map<String, Long> byStatus = new HashMap<>();
        for (Object[] row : obsPolicyRepository.countByWorkflowStatusGrouped()) {
            byStatus.put((String) row[0], (Long) row[1]);
        }
        int draft = byStatus.getOrDefault(ObsIndicatorStatus.DRAFT, 0L).intValue();
        int inReview = byStatus.getOrDefault(ObsIndicatorStatus.IN_REVIEW, 0L).intValue();
        int rejected = byStatus.getOrDefault(ObsIndicatorStatus.REJECTED, 0L).intValue();
        int validated = byStatus.getOrDefault(ObsIndicatorStatus.VALIDATED, 0L).intValue();
        int published = byStatus.getOrDefault(ObsIndicatorStatus.PUBLISHED, 0L).intValue();
        return IndicateursSummary.builder()
                .total(draft + inReview + rejected + validated + published)
                .draft(draft)
                .inReview(inReview)
                .rejected(rejected)
                .validated(validated)
                .published(published)
                .listPath("/ims/observatoire/politiques")
                .build();
    }

    private PortalContentSummary portalContentOverview() {
        List<ObsPortalPageContent> pages = obsPortalPageContentRepository.findAllByOrderByPageKeyAsc();
        return PortalContentSummary.builder()
                .configuredPages(pages.size())
                .listPath("/ims/observatoire/contenu/home")
                .pages(pages.stream()
                        .map(p -> PortalPageItem.builder()
                                .pageKey(p.getPageKey())
                                .updatedAt(DateTimeUtil.toIso(p.getUpdatedAt()))
                                .build())
                        .toList())
                .build();
    }

    private ObservatoireSummary observatoireOverview(int portalPagesCount) {
        ObservatoireTotals totals = ObservatoireTotals.builder()
                .policiesActive((int) obsPolicyRepository.count())
                .domains((int) obsDomainRepository.count())
                .ministries((int) obsMinistryRepository.count())
                .referenceYears((int) obsReferenceYearRepository.count())
                .portalNews((int) obsPortalNewsItemRepository.count())
                .cartographyDomains((int) obsCartographyNodeRepository.countDistinctObsDomainIds())
                .interdependenceMatrices((int) obsPolicyInterdependenceEntryRepository.countDistinctObsPolicyIds())
                .stakeholderMatrices((int) obsPolicyStakeholderEntryRepository.countDistinctObsPolicyIds())
                .riskMatrices((int) obsPolicyRiskEntryRepository.countDistinctObsPolicyIds())
                .portalPages(portalPagesCount)
                .build();

        Map<String, Integer> moduleCounts = Map.ofEntries(
                Map.entry("obs-policies", totals.getPoliciesActive()),
                Map.entry("obs-domains", totals.getDomains()),
                Map.entry("obs-ministries", totals.getMinistries()),
                Map.entry("obs-years", totals.getReferenceYears()),
                Map.entry("obs-news", totals.getPortalNews()),
                Map.entry("obs-cartography", totals.getCartographyDomains()),
                Map.entry("obs-interdependence", totals.getInterdependenceMatrices()),
                Map.entry("obs-stakeholders", totals.getStakeholderMatrices()),
                Map.entry("obs-risks", totals.getRiskMatrices()),
                Map.entry("obs-portal-content", totals.getPortalPages()));

        List<ObsModuleSpec> obsSpecs = List.of(
                new ObsModuleSpec("obs-policies", "Indicateurs politique", "/ims/observatoire/politiques"),
                new ObsModuleSpec("obs-domains", "Domaines d'action", "/ims/observatoire/domaines"),
                new ObsModuleSpec("obs-ministries", "Ministères", "/ims/observatoire/ministeres"),
                new ObsModuleSpec("obs-years", "Années de référence", "/ims/observatoire/annees"),
                new ObsModuleSpec("obs-news", "Actualités & ressources", "/ims/observatoire/actualites"),
                new ObsModuleSpec("obs-cartography", "Cartographie", "/ims/observatoire/cartographie/domaines"),
                new ObsModuleSpec(
                        "obs-interdependence",
                        "Matrices interdépendances",
                        "/ims/observatoire/contenu/interdependances"),
                new ObsModuleSpec(
                        "obs-stakeholders",
                        "Matrices parties prenantes",
                        "/ims/observatoire/contenu/parties-prenantes"),
                new ObsModuleSpec("obs-risks", "Matrices risques", "/ims/observatoire/contenu/risques"),
                new ObsModuleSpec("obs-portal-content", "Contenu pages portail", "/ims/observatoire/contenu/home"));

        List<ObsModule> modules = obsSpecs.stream()
                .map(spec -> ObsModule.builder()
                        .key(spec.key())
                        .label(spec.label())
                        .listPath(spec.listPath())
                        .count(moduleCounts.getOrDefault(spec.key(), 0))
                        .build())
                .toList();

        return ObservatoireSummary.builder().totals(totals).modules(modules).build();
    }

    private AuditSummary auditSummary() {
        Instant since = Instant.now().minus(7, ChronoUnit.DAYS);
        return AuditSummary.builder()
                .last7Days((int) auditLogRepository.countByTimestampGreaterThanEqual(since))
                .total((int) auditLogRepository.count())
                .failedLogins7Days((int) auditLogRepository.countByActionAndTimestampGreaterThanEqual("login_failed", since))
                .build();
    }

    private ActivityPulse activityPulse() {
        Instant since = Instant.now().minus(7, ChronoUnit.DAYS);
        List<AuditLog> rows = auditLogRepository.findByTimestampGreaterThanEqual(since);
        Map<String, Integer> byCategory = new LinkedHashMap<>();
        ACTIVITY_CATEGORY_ORDER.forEach(cat -> byCategory.put(cat, 0));
        Map<String, Integer> daily = new HashMap<>();
        for (AuditLog row : rows) {
            String category = auditCategory(row.getEntityType(), row.getAction());
            if (category != null) {
                byCategory.put(category, byCategory.getOrDefault(category, 0) + 1);
            }
            if (row.getTimestamp() != null) {
                String day = LocalDate.ofInstant(row.getTimestamp(), ZoneOffset.UTC).toString();
                daily.put(day, daily.getOrDefault(day, 0) + 1);
            }
        }
        List<DailyCount> dailySeries = new ArrayList<>();
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        for (int offset = 6; offset >= 0; offset--) {
            String day = today.minusDays(offset).toString();
            dailySeries.add(DailyCount.builder().date(day).count(daily.getOrDefault(day, 0)).build());
        }
        return ActivityPulse.builder()
                .total(rows.size())
                .byCategory(byCategory)
                .daily(dailySeries)
                .build();
    }

    private List<AttentionItem> attentionItems(
            int notificationsPending,
            SubmissionTotals submissionTotals,
            int failedLogins,
            int rejectedCount,
            IndicateursSummary indicateurs,
            int publishReadyCount) {
        List<AttentionItem> items = new ArrayList<>();
        int inReview = submissionTotals.getInReview();
        int indicateursReview = indicateurs.getInReview();

        if (inReview > 0) {
            items.add(AttentionItem.builder()
                    .severity(inReview >= 5 ? "high" : "medium")
                    .category("cncpp")
                    .categoryLabel(CATEGORY_LABELS.get("cncpp"))
                    .title(inReview + " saisie" + (inReview > 1 ? "s" : "") + " CNCPP en attente de validation")
                    .detail("Des dossiers soumis par les départements attendent une décision des validateurs.")
                    .link("/ims/cncpp")
                    .count(inReview)
                    .build());
        }
        if (indicateursReview > 0) {
            items.add(AttentionItem.builder()
                    .severity(indicateursReview >= 5 ? "high" : "medium")
                    .category("observatoire")
                    .categoryLabel(CATEGORY_LABELS.get("observatoire"))
                    .title(indicateursReview + " indicateur" + (indicateursReview > 1 ? "s" : "")
                            + " en attente de validation")
                    .detail("Des indicateurs politique publique attendent une décision avant publication.")
                    .link("/ims/observatoire/politiques")
                    .count(indicateursReview)
                    .build());
        }
        if (publishReadyCount > 0) {
            items.add(AttentionItem.builder()
                    .severity("medium")
                    .category("cncpp")
                    .categoryLabel(CATEGORY_LABELS.get("cncpp"))
                    .title(publishReadyCount + " matrice" + (publishReadyCount > 1 ? "s" : "") + " validée"
                            + (publishReadyCount > 1 ? "s" : "") + " prête" + (publishReadyCount > 1 ? "s" : "")
                            + " à publier")
                    .detail("Interdépendances, parties prenantes ou risques validés et non encore publiés sur le portail.")
                    .link("/ims/cncpp")
                    .count(publishReadyCount)
                    .build());
        }
        if (notificationsPending > 0) {
            items.add(AttentionItem.builder()
                    .severity(notificationsPending >= 3 ? "medium" : "low")
                    .category("notification")
                    .categoryLabel(CATEGORY_LABELS.get("notification"))
                    .title(notificationsPending + " alerte" + (notificationsPending > 1 ? "s" : "")
                            + " validateur non traitée" + (notificationsPending > 1 ? "s" : ""))
                    .detail("Des notifications de validation restent ouvertes dans le centre de notifications.")
                    .link("/ims/notifications")
                    .count(notificationsPending)
                    .build());
        }
        if (failedLogins > 0) {
            items.add(AttentionItem.builder()
                    .severity(failedLogins >= 3 ? "high" : "medium")
                    .category("security")
                    .categoryLabel(CATEGORY_LABELS.get("security"))
                    .title(failedLogins + " tentative" + (failedLogins > 1 ? "s" : "") + " de connexion refusée"
                            + (failedLogins > 1 ? "s" : "") + " (7 j)")
                    .detail("Des identifiants incorrects ont été utilisés — consultez le journal d'audit sécurité.")
                    .link("/ims/logs")
                    .count(failedLogins)
                    .build());
        }
        if (rejectedCount > 0 && inReview == 0) {
            items.add(AttentionItem.builder()
                    .severity("low")
                    .category("cncpp")
                    .categoryLabel(CATEGORY_LABELS.get("cncpp"))
                    .title(rejectedCount + " saisie" + (rejectedCount > 1 ? "s" : "") + " CNCPP refusée"
                            + (rejectedCount > 1 ? "s" : ""))
                    .detail("Des dossiers ont été rejetés et peuvent nécessiter un suivi avec les départements concernés.")
                    .link("/ims/cncpp")
                    .count(rejectedCount)
                    .build());
        }
        return items;
    }

    private List<PlatformDomain> platformDomains(
            int politiquesActive,
            SubmissionTotals submissionTotals,
            ObservatoireTotals obsTotals,
            IndicateursSummary indicateurs,
            int usersActive,
            int departmentsActive,
            int auditLast7) {
        List<DomainIndicator> cncppIndicators = List.of(
                DomainIndicator.builder().label("Politiques actives").value(politiquesActive).build(),
                DomainIndicator.builder()
                        .label("Saisies en revue")
                        .value(submissionTotals.getInReview())
                        .alert(submissionTotals.getInReview() > 0)
                        .build(),
                DomainIndicator.builder()
                        .label("Publiés portail")
                        .value(submissionTotals.getPublished())
                        .build());

        int matrixCount = obsTotals.getInterdependenceMatrices()
                + obsTotals.getStakeholderMatrices()
                + obsTotals.getRiskMatrices();
        List<DomainIndicator> obsIndicators = List.of(
                DomainIndicator.builder().label("Indicateurs publiés").value(indicateurs.getPublished()).build(),
                DomainIndicator.builder()
                        .label("Indicateurs en revue")
                        .value(indicateurs.getInReview())
                        .alert(indicateurs.getInReview() > 0)
                        .build(),
                DomainIndicator.builder()
                        .label("Matrices / pages CMS")
                        .value(matrixCount + obsTotals.getPortalPages())
                        .build());

        List<DomainIndicator> govIndicators = List.of(
                DomainIndicator.builder().label("Utilisateurs actifs").value(usersActive).build(),
                DomainIndicator.builder().label("Départements actifs").value(departmentsActive).build(),
                DomainIndicator.builder().label("Événements audit (7 j)").value(auditLast7).build());

        String obsStatus = domainStatus(obsIndicators);
        String cncppStatus = domainStatus(cncppIndicators);

        return List.of(
                PlatformDomain.builder()
                        .key("cncpp")
                        .name("Cycle CNCPP")
                        .description("Élaboration, validation et publication des outils de cadrage")
                        .status(cncppStatus)
                        .statusLabel(statusLabel(cncppStatus, "Normal", "Action requise", "Peu d'activité"))
                        .link("/ims/cncpp")
                        .indicators(cncppIndicators)
                        .build(),
                PlatformDomain.builder()
                        .key("observatoire")
                        .name("Observatoire portail")
                        .description("Indicateurs, contenus éditoriaux et matrices publiques")
                        .status(obsStatus)
                        .statusLabel(statusLabel(obsStatus, "Normal", "Action requise", "Contenu limité"))
                        .link("/ims/observatoire/politiques")
                        .indicators(obsIndicators)
                        .build(),
                PlatformDomain.builder()
                        .key("governance")
                        .name("Gouvernance & sécurité")
                        .description("Comptes, structures organisationnelles et traçabilité")
                        .status(usersActive > 0 ? "ok" : "inactive")
                        .statusLabel(usersActive > 0 ? "Normal" : "Peu d'activité")
                        .link("/ims/users")
                        .indicators(govIndicators)
                        .build());
    }

    private ExecutiveBrief executiveBrief(
            int usersActive,
            int departmentsActive,
            SubmissionTotals submissionTotals,
            ObservatoireTotals obsTotals,
            IndicateursSummary indicateurs,
            int auditLast7,
            List<AttentionItem> attentionItems) {
        int inReview = submissionTotals.getInReview();
        int totalSub = submissionTotals.getTotal();
        int validated = submissionTotals.getValidated();
        int published = submissionTotals.getPublished();
        int indPublished = indicateurs.getPublished();
        int indReview = indicateurs.getInReview();

        String health = "ok";
        if (attentionItems.stream().anyMatch(i -> "high".equals(i.getSeverity()))) {
            health = "attention";
        } else if (!attentionItems.isEmpty()) {
            health = "attention";
        }

        List<String> lines = new ArrayList<>();
        lines.add(usersActive + " utilisateur" + (usersActive > 1 ? "s" : "") + " actif"
                + (usersActive > 1 ? "s" : "") + " réparti" + (usersActive > 1 ? "s" : "") + " sur " + departmentsActive
                + " département" + (departmentsActive > 1 ? "s" : "") + " opérationnel"
                + (departmentsActive > 1 ? "s" : "") + ".");

        if (totalSub == 0) {
            lines.add("Aucune saisie CNCPP n'est enregistrée pour le moment.");
        } else if (inReview > 0) {
            lines.add("Le cycle CNCPP compte " + totalSub + " saisie" + (totalSub > 1 ? "s" : "") + " active"
                    + (totalSub > 1 ? "s" : "") + " : " + inReview + " en attente de validation, " + published
                    + " publiée" + (published > 1 ? "s" : "") + " sur le portail.");
        } else {
            lines.add("Le cycle CNCPP est à jour : " + validated + " validée" + (validated > 1 ? "s" : "") + ", "
                    + published + " publiée" + (published > 1 ? "s" : "") + " sur le portail (sur " + totalSub
                    + " saisie" + (totalSub > 1 ? "s" : "") + " active" + (totalSub > 1 ? "s" : "") + ").");
        }

        if (indPublished == 0 && indicateurs.getTotal() == 0) {
            lines.add("Aucun indicateur politique publique n'est encore enregistré.");
        } else if (indReview > 0) {
            lines.add("Les indicateurs comptent " + indPublished + " publié" + (indPublished > 1 ? "s" : "") + " et "
                    + indReview + " en attente de validation (" + obsTotals.getDomains() + " domaine"
                    + (obsTotals.getDomains() > 1 ? "s" : "") + " d'action).");
        } else {
            lines.add("L'Observatoire diffuse " + indPublished + " indicateur" + (indPublished > 1 ? "s" : "")
                    + " publié" + (indPublished > 1 ? "s" : "") + " et " + obsTotals.getPortalPages() + " page"
                    + (obsTotals.getPortalPages() > 1 ? "s" : "") + " de contenu portail.");
        }

        lines.add(auditLast7 + " événement" + (auditLast7 > 1 ? "s" : "") + " "
                + (auditLast7 > 1 ? "ont" : "a") + " été tracé" + (auditLast7 > 1 ? "s" : "") + " dans le journal d'audit sur les 7 derniers jours.");

        return ExecutiveBrief.builder()
                .health(health)
                .healthLabel("attention".equals(health) ? "Points de vigilance" : "Système opérationnel")
                .lines(lines)
                .attentionCount(attentionItems.size())
                .build();
    }

    private List<RecentActivityItem> recentActivity() {
        return auditLogRepository.findTop15ByOrderByTimestampDesc().stream()
                .map(row -> {
                    User actor = row.getUser();
                    String category = auditCategory(row.getEntityType(), row.getAction());
                    String username = actor != null
                            ? actor.getUsername()
                            : row.getMeta() != null ? (String) row.getMeta().get("username") : null;
                    return RecentActivityItem.builder()
                            .id(row.getId())
                            .action(row.getAction())
                            .entityType(row.getEntityType())
                            .entityId(row.getEntityId())
                            .timestamp(DateTimeUtil.toIso(row.getTimestamp()))
                            .username(username)
                            .fullName(actor != null ? actor.getFullName() : null)
                            .meta(row.getMeta() == null ? Map.of() : row.getMeta())
                            .category(category)
                            .categoryLabel(category == null ? null : CATEGORY_LABELS.get(category))
                            .build();
                })
                .toList();
    }

    private String auditCategory(String entityType, String action) {
        String et = entityType == null ? "" : entityType.toLowerCase();
        if (SECURITY_ACTIONS.contains(action) || "auth".equals(et)) {
            return "security";
        }
        if (et.startsWith("obs_")) {
            return "observatoire";
        }
        if (et.startsWith("phase") || "politique_publique".equals(et)) {
            return "cncpp";
        }
        if ("user".equals(et) || "role".equals(et)) {
            return "user";
        }
        if ("department".equals(et) || "departments".equals(et)) {
            return "department";
        }
        if ("notification".equals(et)) {
            return "notification";
        }
        return null;
    }

    private String domainStatus(List<DomainIndicator> indicators) {
        if (indicators.stream().anyMatch(i -> Boolean.TRUE.equals(i.getAlert()))) {
            return "attention";
        }
        if (indicators.stream().allMatch(i -> i.getValue() == null || i.getValue() == 0)) {
            return "inactive";
        }
        return "ok";
    }

    private String statusLabel(String status, String ok, String attention, String inactive) {
        return switch (status) {
            case "attention" -> attention;
            case "inactive" -> inactive;
            default -> ok;
        };
    }

    private record SubmissionModuleSpec(
            String key,
            String label,
            String listPath,
            LongSupplier totalSupplier,
            LongSupplier inReviewSupplier,
            LongSupplier validatedSupplier,
            LongSupplier rejectedSupplier,
            LongSupplier publishedSupplier) {

        SubmissionModule toModule() {
            return SubmissionModule.builder()
                    .key(key)
                    .label(label)
                    .listPath(listPath)
                    .total((int) totalSupplier.getAsLong())
                    .inReview((int) inReviewSupplier.getAsLong())
                    .validated((int) validatedSupplier.getAsLong())
                    .rejected((int) rejectedSupplier.getAsLong())
                    .published((int) publishedSupplier.getAsLong())
                    .build();
        }
    }

    private record ObsModuleSpec(String key, String label, String listPath) {
    }
}

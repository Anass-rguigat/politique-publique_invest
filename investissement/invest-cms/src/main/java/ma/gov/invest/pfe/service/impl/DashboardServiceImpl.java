package ma.gov.invest.pfe.service.impl;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.client.CatalogDashboardClient;
import ma.gov.invest.pfe.dto.DashboardOverviewDto;
import ma.gov.invest.pfe.dto.UsersSummaryDto;
import ma.gov.invest.pfe.entity.PageContent;
import ma.gov.invest.pfe.entity.PageContent.PageType;
import ma.gov.invest.pfe.entity.ProduitFinancier;
import ma.gov.invest.pfe.entity.User;
import ma.gov.invest.pfe.repository.AccordRepository;
import ma.gov.invest.pfe.repository.PageContentRepository;
import ma.gov.invest.pfe.repository.PaysRepository;
import ma.gov.invest.pfe.repository.ProcedureReglementationRepository;
import ma.gov.invest.pfe.repository.ProduitFinancierRepository;
import ma.gov.invest.pfe.repository.RapportIncitationRepository;
import ma.gov.invest.pfe.repository.RapportReglementationRepository;
import ma.gov.invest.pfe.repository.RegionRepository;
import ma.gov.invest.pfe.repository.UserRepository;
import ma.gov.invest.pfe.service.DashboardService;

@Service
public class DashboardServiceImpl implements DashboardService {

    private final UserRepository userRepository;
    private final AccordRepository accordRepository;
    private final PageContentRepository pageContentRepository;
    private final ProduitFinancierRepository produitFinancierRepository;
    private final ProcedureReglementationRepository procedureReglementationRepository;
    private final RapportReglementationRepository rapportReglementationRepository;
    private final RapportIncitationRepository rapportIncitationRepository;
    private final PaysRepository paysRepository;
    private final RegionRepository regionRepository;
    private final CatalogDashboardClient catalogDashboardClient;

    public DashboardServiceImpl(
        UserRepository userRepository,
        AccordRepository accordRepository,
        PageContentRepository pageContentRepository,
        ProduitFinancierRepository produitFinancierRepository,
        ProcedureReglementationRepository procedureReglementationRepository,
        RapportReglementationRepository rapportReglementationRepository,
        RapportIncitationRepository rapportIncitationRepository,
        PaysRepository paysRepository,
        RegionRepository regionRepository,
        CatalogDashboardClient catalogDashboardClient) {
        this.userRepository = userRepository;
        this.accordRepository = accordRepository;
        this.pageContentRepository = pageContentRepository;
        this.produitFinancierRepository = produitFinancierRepository;
        this.procedureReglementationRepository = procedureReglementationRepository;
        this.rapportReglementationRepository = rapportReglementationRepository;
        this.rapportIncitationRepository = rapportIncitationRepository;
        this.paysRepository = paysRepository;
        this.regionRepository = regionRepository;
        this.catalogDashboardClient = catalogDashboardClient;
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardOverviewDto overview() {
        List<User> allUsers = userRepository.findAll();
        List<PageContent> pages = pageContentRepository.findAll();

        Map<String, Long> byType = pages.stream()
            .collect(Collectors.groupingBy(p -> p.getPageType().name(), Collectors.counting()));

        long eservices = pages.stream().filter(p -> p.getPageType() == PageType.ESERVICE).count();
        long eservicesPub = pages.stream()
            .filter(p -> p.getPageType() == PageType.ESERVICE && p.isPublished()).count();
        long infras = pages.stream().filter(p -> p.getPageType() == PageType.INFRASTRUCTURE).count();
        long infrasPub = pages.stream()
            .filter(p -> p.getPageType() == PageType.INFRASTRUCTURE && p.isPublished()).count();
        long regionChiffres = pages.stream()
            .filter(p -> p.getPageType() == PageType.REGION_EN_CHIFFRES).count();

        long accordsTotal = accordRepository.count();
        long accordsPublished = accordRepository.findByPublishedTrueOrderByTitleAsc().size();

        List<ProduitFinancier> bankProducts = produitFinancierRepository.findAll();
        long bankTotal = bankProducts.size();
        long bankPublished = bankProducts.stream().filter(ProduitFinancier::isPublished).count();

        Map<String, Long> byRole = new LinkedHashMap<>();
        for (User.Role role : User.Role.values()) {
            long count = allUsers.stream()
                .filter(u -> u.getRole() == role && u.isActive())
                .count();
            if (count > 0) {
                byRole.put(role.name(), count);
            }
        }

        Map<String, Object> catalog = catalogDashboardClient.fetchStats();
        long cmsRegions = regionRepository.count();

        return DashboardOverviewDto.builder()
            .generatedAt(Instant.now())
            .usersCount(allUsers.size())
            .projetsCount(longVal(catalog, "projetsTotal"))
            .projetsPublished(longVal(catalog, "projetsPublished"))
            .regionsCount(Math.max(longVal(catalog, "regionsTotal"), cmsRegions))
            .regionsPublished(longVal(catalog, "regionsPublished"))
            .secteursCount(longVal(catalog, "secteursTotal"))
            .secteursPublished(longVal(catalog, "secteursPublished"))
            .accordsCount(accordsTotal)
            .accordsPublished(accordsPublished)
            .provincesCount(longVal(catalog, "provincesTotal"))
            .provincesPublished(longVal(catalog, "provincesPublished"))
            .branchesCount(longVal(catalog, "branchesTotal"))
            .activitesCount(longVal(catalog, "activitesTotal"))
            .pageContentsCount(pages.size())
            .eservicesCount(eservices)
            .eservicesPublished(eservicesPub)
            .infrastructuresCount(infras)
            .infrastructuresPublished(infrasPub)
            .solutionsBancairesCount(bankTotal)
            .solutionsBancairesPublished(bankPublished)
            .mecanismesCount(longVal(catalog, "mecanismesTotal"))
            .mecanismesPublished(longVal(catalog, "mecanismesPublished"))
            .partenairesCount(longVal(catalog, "partenairesTotal"))
            .partenairesPublished(longVal(catalog, "partenairesPublished"))
            .proceduresCount(procedureReglementationRepository.count())
            .rapportsCount(rapportReglementationRepository.count() + rapportIncitationRepository.count())
            .paysCount(paysRepository.count())
            .fichesRegionsCount(longVal(catalog, "fichesRegions"))
            .fichesSecteursCount(longVal(catalog, "fichesSecteurs"))
            .organisationsCount(longVal(catalog, "organisationsTotal"))
            .metiersAvenirCount(longVal(catalog, "metiersAvenirTotal"))
            .regionEnChiffresCount(regionChiffres)
            .contentByType(byType)
            .users(UsersSummaryDto.builder()
                .active(allUsers.stream().filter(User::isActive).count())
                .total(allUsers.size())
                .byRole(byRole)
                .build())
            .build();
    }

    private static long longVal(Map<String, Object> map, String key) {
        Object v = map.get(key);
        if (v instanceof Number n) {
            return n.longValue();
        }
        return 0L;
    }
}

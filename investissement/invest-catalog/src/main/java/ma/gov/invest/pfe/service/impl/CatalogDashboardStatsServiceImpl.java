package ma.gov.invest.pfe.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.dto.CatalogDashboardStatsDto;
import ma.gov.invest.pfe.repository.ActiviteRepository;
import ma.gov.invest.pfe.repository.BrancheRepository;
import ma.gov.invest.pfe.repository.FicheRegionRepository;
import ma.gov.invest.pfe.repository.FicheSecteurRepository;
import ma.gov.invest.pfe.repository.MecanismeFinancementRepository;
import ma.gov.invest.pfe.repository.MetierAvenirRepository;
import ma.gov.invest.pfe.repository.OrganisationRepository;
import ma.gov.invest.pfe.repository.PartenaireRepository;
import ma.gov.invest.pfe.repository.ProjetRepository;
import ma.gov.invest.pfe.repository.ProvinceRepository;
import ma.gov.invest.pfe.repository.RegionRepository;
import ma.gov.invest.pfe.repository.SecteurRepository;
import ma.gov.invest.pfe.service.CatalogDashboardStatsService;

@Service
public class CatalogDashboardStatsServiceImpl implements CatalogDashboardStatsService {

    private final ProjetRepository projetRepository;
    private final RegionRepository regionRepository;
    private final SecteurRepository secteurRepository;
    private final ProvinceRepository provinceRepository;
    private final BrancheRepository brancheRepository;
    private final ActiviteRepository activiteRepository;
    private final MecanismeFinancementRepository mecanismeFinancementRepository;
    private final PartenaireRepository partenaireRepository;
    private final FicheRegionRepository ficheRegionRepository;
    private final FicheSecteurRepository ficheSecteurRepository;
    private final OrganisationRepository organisationRepository;
    private final MetierAvenirRepository metierAvenirRepository;

    public CatalogDashboardStatsServiceImpl(
        ProjetRepository projetRepository,
        RegionRepository regionRepository,
        SecteurRepository secteurRepository,
        ProvinceRepository provinceRepository,
        BrancheRepository brancheRepository,
        ActiviteRepository activiteRepository,
        MecanismeFinancementRepository mecanismeFinancementRepository,
        PartenaireRepository partenaireRepository,
        FicheRegionRepository ficheRegionRepository,
        FicheSecteurRepository ficheSecteurRepository,
        OrganisationRepository organisationRepository,
        MetierAvenirRepository metierAvenirRepository) {
        this.projetRepository = projetRepository;
        this.regionRepository = regionRepository;
        this.secteurRepository = secteurRepository;
        this.provinceRepository = provinceRepository;
        this.brancheRepository = brancheRepository;
        this.activiteRepository = activiteRepository;
        this.mecanismeFinancementRepository = mecanismeFinancementRepository;
        this.partenaireRepository = partenaireRepository;
        this.ficheRegionRepository = ficheRegionRepository;
        this.ficheSecteurRepository = ficheSecteurRepository;
        this.organisationRepository = organisationRepository;
        this.metierAvenirRepository = metierAvenirRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public CatalogDashboardStatsDto stats() {
        long projetsTotal = projetRepository.count();
        long projetsPublished = projetRepository.countPublished();
        long regionsTotal = regionRepository.count();
        long regionsPublished = regionRepository.findByPublishedTrueOrderByNameAsc().size();
        long secteursTotal = secteurRepository.count();
        long secteursPublished = secteurRepository.findByPublishedTrueOrderByNameAsc().size();
        long provincesTotal = provinceRepository.count();
        long provincesPublished = provinceRepository.findByPublishedTrueOrderByTitleAsc().size();
        long mecanismesTotal = mecanismeFinancementRepository.count();
        long mecanismesPublished = mecanismeFinancementRepository.findAll().stream()
            .filter(m -> m.isPublished()).count();
        long partenairesTotal = partenaireRepository.count();
        long partenairesPublished = partenaireRepository.findAll().stream()
            .filter(p -> p.isPublished()).count();

        return CatalogDashboardStatsDto.builder()
            .projetsTotal(projetsTotal)
            .projetsPublished(projetsPublished)
            .regionsTotal(regionsTotal)
            .regionsPublished(regionsPublished)
            .secteursTotal(secteursTotal)
            .secteursPublished(secteursPublished)
            .provincesTotal(provincesTotal)
            .provincesPublished(provincesPublished)
            .branchesTotal(brancheRepository.count())
            .activitesTotal(activiteRepository.count())
            .mecanismesTotal(mecanismesTotal)
            .mecanismesPublished(mecanismesPublished)
            .partenairesTotal(partenairesTotal)
            .partenairesPublished(partenairesPublished)
            .fichesRegions(ficheRegionRepository.count())
            .fichesSecteurs(ficheSecteurRepository.count())
            .organisationsTotal(organisationRepository.count())
            .metiersAvenirTotal(metierAvenirRepository.count())
            .build();
    }
}

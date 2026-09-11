package ma.gov.invest.pfe.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.entity.TypeReferentiel.Groupe;
import ma.gov.invest.pfe.service.AccordService;
import ma.gov.invest.pfe.service.FicheRegionService;
import ma.gov.invest.pfe.service.FicheSecteurService;
import ma.gov.invest.pfe.service.MecanismeFinancementService;
import ma.gov.invest.pfe.service.OrganisationService;
import ma.gov.invest.pfe.service.PalierEmploiService;
import ma.gov.invest.pfe.service.PalierInvestissementService;
import ma.gov.invest.pfe.service.PartenaireService;
import ma.gov.invest.pfe.service.ProcedureReglementationService;
import ma.gov.invest.pfe.service.ProduitFinancierService;
import ma.gov.invest.pfe.service.ProjetService;
import ma.gov.invest.pfe.service.RapportIncitationService;
import ma.gov.invest.pfe.service.RapportReglementationService;
import ma.gov.invest.pfe.service.RegionService;
import ma.gov.invest.pfe.service.SecteurService;
import ma.gov.invest.pfe.service.SectionPageService;
import ma.gov.invest.pfe.service.TypeReferentielService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@RestController
@RequestMapping("/api/portail")
@RequiredArgsConstructor
public class PortailController {

    private final CacheVersionService cacheVersionService;
    private final ProjetService projetService;
    private final RegionService regionService;
    private final SecteurService secteurService;
    private final PalierInvestissementService palierInvestissementService;
    private final PalierEmploiService palierEmploiService;
    private final TypeReferentielService typeReferentielService;
    private final FicheSecteurService ficheSecteurService;
    private final FicheRegionService ficheRegionService;
    private final SectionPageService sectionPageService;
    private final OrganisationService organisationService;
    private final ProduitFinancierService produitFinancierService;
    private final MecanismeFinancementService mecanismeFinancementService;
    private final PartenaireService partenaireService;
    private final ProcedureReglementationService procedureReglementationService;
    private final RapportReglementationService rapportReglementationService;
    private final RapportIncitationService rapportIncitationService;
    private final AccordService accordService;

    @GetMapping("/config")
    public Map<String, Object> config() {
        return cacheVersionService.config();
    }

    @GetMapping("/version")
    public Map<String, Object> version() {
        return cacheVersionService.currentVersion();
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @GetMapping("/projets")
    public Map<String, Object> projets(
        @RequestParam(defaultValue = "0") int offset,
        @RequestParam(defaultValue = "50") int limit,
        @RequestParam(required = false) String regionId,
        @RequestParam(required = false) String sectorId,
        @RequestParam(required = false) String palierInv,
        @RequestParam(required = false) String palierEmp,
        @RequestParam(required = false) String search) {
        return projetService.findPublishedPage(offset, limit, regionId, sectorId, palierInv, palierEmp, search);
    }

    @GetMapping("/projets/par-secteur/{sectorId}")
    public Map<String, Object> projetsAllBySector(@PathVariable String sectorId) {
        return Map.of("items", projetService.findPublishedBySector(sectorId));
    }

    @GetMapping("/projets/par-region/{regionId}")
    public Map<String, Object> projetsAllByRegion(@PathVariable String regionId) {
        return Map.of("items", projetService.findPublishedByRegion(regionId));
    }

    @GetMapping("/projets/count-secteur/{id}")
    public Map<String, Long> projetsCountSector(@PathVariable String id) {
        return Map.of("count", projetService.countBySector(id));
    }

    @GetMapping("/projets/count-region/{id}")
    public Map<String, Long> projetsCountRegion(@PathVariable String id) {
        return Map.of("count", projetService.countByRegion(id));
    }

    @GetMapping("/regions")
    public List<Map<String, Object>> regions() {
        return regionService.findPublishedForPortail();
    }

    @GetMapping("/secteurs")
    public List<Map<String, Object>> secteurs() {
        return secteurService.findPublishedForPortail();
    }

    /** Secteurs utilisés par au moins un projet publié — filtre page Opportunités. */
    @GetMapping("/referentiels/secteurs-projets")
    public List<Map<String, Object>> secteursUsedByProjets() {
        return projetService.findSecteursUsedByPublishedProjets();
    }

    @GetMapping("/referentiels/paliers-investissement")
    public List<Map<String, Object>> referentielPalierInvestissements() {
        return palierInvestissementService.findPublishedForPortail();
    }

    @GetMapping("/referentiels/paliers-emploi")
    public List<Map<String, Object>> referentielPalierEmploi() {
        return palierEmploiService.findPublishedForPortail();
    }

    @GetMapping("/referentiels/types-eservice")
    public List<Map<String, Object>> referentielTypesEservice() {
        return typeReferentielService.findPublishedByGroupe(Groupe.TYPE_ESERVICE);
    }

    @GetMapping("/referentiels/types-infra")
    public List<Map<String, Object>> referentielTypesInfra() {
        return typeReferentielService.findPublishedByGroupe(Groupe.TYPE_INFRASTRUCTURE);
    }

    @GetMapping("/fiches-secteurs")
    public List<Map<String, Object>> fichesSecteurs() {
        return ficheSecteurService.findPublishedForPortail();
    }

    @GetMapping("/fiches-regions")
    public List<Map<String, Object>> fichesRegions() {
        return ficheRegionService.findPublishedForPortail();
    }

    @GetMapping("/pages/home/hero")
    public Map<String, Object> homeHero() {
        return sectionPageService.homeHero();
    }

    @GetMapping("/pages/home/destinations")
    public List<Map<String, Object>> homeDestinations() {
        return sectionPageService.homeDestinations();
    }

    @GetMapping("/pages/home/histoires")
    public List<Map<String, Object>> homeHistoires() {
        return sectionPageService.homeHistoires();
    }

    @GetMapping("/pages/home/evenements")
    public List<Map<String, Object>> homeEvenements() {
        return sectionPageService.homeEvenements();
    }

    @GetMapping("/pages/opportunities/pret-investir")
    public List<Map<String, Object>> pretInvestir() {
        return sectionPageService.pretInvestir();
    }

    @GetMapping("/pages/regions/{regionId}/chiffres")
    public List<Map<String, Object>> regionChiffres(@PathVariable String regionId) {
        return sectionPageService.regionChiffres(regionId);
    }

    @GetMapping("/eservices")
    public Map<String, Object> eservices(
        @RequestParam(defaultValue = "0") int offset,
        @RequestParam(defaultValue = "24") int limit,
        @RequestParam(required = false) String typeId) {
        return sectionPageService.eservicesPage(offset, limit, typeId);
    }

    @GetMapping("/infrastructures/all")
    public Map<String, Object> infrastructuresAll() {
        return Map.of("items", sectionPageService.infrastructuresAll());
    }

    @GetMapping("/organisations")
    public List<Map<String, Object>> organisations() {
        return organisationService.findPublishedForPortail();
    }

    @GetMapping("/opportunites/stats")
    public Map<String, Object> opportunitesStats() {
        return projetService.opportunitesStats();
    }

    @GetMapping("/opportunites/hero")
    public Map<String, Object> opportunitesHero() {
        return projetService.opportunitesHero();
    }

    @GetMapping("/hero-financement")
    public Map<String, Object> heroFinancement() {
        return sectionPageService.heroFinancement();
    }

    @GetMapping({ "/hero-infrastructure", "/pages/infrastructure/hero" })
    public Map<String, Object> heroInfrastructure() {
        return sectionPageService.heroInfrastructure();
    }

    @GetMapping("/pages/fiscalite/hero")
    public Map<String, Object> heroFiscalite() {
        return sectionPageService.heroFiscalite();
    }

    @GetMapping("/pages/reglementation/hero")
    public Map<String, Object> heroReglementation() {
        return sectionPageService.heroReglementation();
    }

    @GetMapping("/pages/eservices/hero")
    public Map<String, Object> heroEservice() {
        return sectionPageService.heroEservice();
    }

    @GetMapping("/pages/accords/hero")
    public Map<String, Object> heroAccords() {
        return sectionPageService.heroAccords();
    }

    @GetMapping("/fiscalite-section-financement")
    public Map<String, Object> fiscaliteSection() {
        return sectionPageService.fiscaliteSection();
    }

    @GetMapping("/bank-solutions/taxonomies")
    public Map<String, Object> bankSolutionsTaxonomies() {
        return produitFinancierService.bankSolutionsTaxonomies();
    }

    @GetMapping("/bank-solutions/produits")
    public Map<String, Object> bankSolutionsProduits(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "6") int limit,
        @RequestParam(required = false) String institution,
        @RequestParam(required = false) String produit,
        @RequestParam(required = false) String type_banque,
        @RequestParam(required = false) String type_produit) {
        return produitFinancierService.bankSolutionsProduits(
            page, limit, institution, produit, type_banque, type_produit);
    }

    @GetMapping("/mecanismes-financement/taxonomies")
    public Map<String, Object> mecanismesTaxonomies() {
        return mecanismeFinancementService.mecanismesTaxonomies();
    }

    @GetMapping("/mecanismes-financement/items")
    public Map<String, Object> mecanismesItems(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "6") int limit,
        @RequestParam(required = false) String type_soutien,
        @RequestParam(required = false) String type_organisme,
        @RequestParam(required = false) String cible_normalise,
        @RequestParam(required = false) String organisme) {
        return mecanismeFinancementService.mecanismesItems(
            page, limit, type_soutien, type_organisme, cible_normalise, organisme);
    }

    @GetMapping("/partenaires")
    public Map<String, Object> partenaires() {
        return partenaireService.partenaires();
    }

    @GetMapping("/reglementations-documents")
    public Map<String, Object> reglementationsDocuments() {
        return procedureReglementationService.reglementationsDocuments();
    }

    @GetMapping("/rapports-incitation")
    public Map<String, Object> rapportsIncitation() {
        return rapportIncitationService.rapportsIncitation();
    }

    @GetMapping("/rapports-reglementation")
    public Map<String, Object> rapportsReglementation() {
        return rapportReglementationService.rapportsReglementation();
    }

    @GetMapping("/accords/stats")
    public Map<String, Object> accordsStats() {
        return accordService.accordsStats();
    }

    @GetMapping("/accords/data")
    public Map<String, Object> accordsData() {
        return accordService.accordsData();
    }

    @GetMapping("/accords/page")
    public Map<String, Object> accordsPage() {
        return accordService.accordsPage();
    }

    @GetMapping("/pages/simulateur-charte/hero")
    public Map<String, Object> heroCharte() {
        return sectionPageService.heroCharte();
    }

    @GetMapping("/pages/simulateur-tpme/hero")
    public Map<String, Object> heroTpme() {
        return sectionPageService.heroTpme();
    }
}

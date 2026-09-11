package ma.gov.invest.pfe.controller;

import java.util.List;
import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.entity.Accord;
import ma.gov.invest.pfe.entity.Activite;
import ma.gov.invest.pfe.entity.Branche;
import ma.gov.invest.pfe.entity.FicheRegion;
import ma.gov.invest.pfe.entity.FicheSecteur;
import ma.gov.invest.pfe.entity.DocumentReglementation;
import ma.gov.invest.pfe.entity.MecanismeFinancement;
import ma.gov.invest.pfe.entity.Organisation;
import ma.gov.invest.pfe.entity.PageContent;
import ma.gov.invest.pfe.entity.PalierEmploi;
import ma.gov.invest.pfe.entity.PalierInvestissement;
import ma.gov.invest.pfe.entity.Partenaire;
import ma.gov.invest.pfe.entity.Pays;
import ma.gov.invest.pfe.entity.ProcedureReglementation;
import ma.gov.invest.pfe.entity.ProduitFinancier;
import ma.gov.invest.pfe.entity.Projet;
import ma.gov.invest.pfe.entity.Province;
import ma.gov.invest.pfe.entity.RapportIncitation;
import ma.gov.invest.pfe.entity.RapportReglementation;
import ma.gov.invest.pfe.entity.Region;
import ma.gov.invest.pfe.entity.Secteur;
import ma.gov.invest.pfe.entity.TypeAccord;
import ma.gov.invest.pfe.entity.TypeReferentiel;
import ma.gov.invest.pfe.entity.MetierAvenir;
import ma.gov.invest.pfe.service.AccordService;
import ma.gov.invest.pfe.service.ActiviteService;
import ma.gov.invest.pfe.service.AdminMetaService;
import ma.gov.invest.pfe.service.BrancheService;
import ma.gov.invest.pfe.service.DocumentReglementationService;
import ma.gov.invest.pfe.service.FicheRegionService;
import ma.gov.invest.pfe.service.FicheSecteurService;
import ma.gov.invest.pfe.service.MecanismeFinancementService;
import ma.gov.invest.pfe.service.FichierUploadService;
import ma.gov.invest.pfe.service.OrganisationService;
import ma.gov.invest.pfe.service.PalierEmploiService;
import ma.gov.invest.pfe.service.PalierInvestissementService;
import ma.gov.invest.pfe.service.PartenaireService;
import ma.gov.invest.pfe.service.PaysService;
import ma.gov.invest.pfe.service.ProcedureReglementationService;
import ma.gov.invest.pfe.service.ProduitFinancierService;
import ma.gov.invest.pfe.service.ProjetService;
import ma.gov.invest.pfe.service.ProvinceService;
import ma.gov.invest.pfe.service.RapportIncitationService;
import ma.gov.invest.pfe.service.RapportReglementationService;
import ma.gov.invest.pfe.service.ReferentielLookupService;
import ma.gov.invest.pfe.service.RegionService;
import ma.gov.invest.pfe.service.SecteurService;
import ma.gov.invest.pfe.service.TypeAccordService;
import ma.gov.invest.pfe.service.TypeReferentielService;
import ma.gov.invest.pfe.service.MetierAvenirService;
import ma.gov.invest.pfe.service.SectionPageService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@RestController
@RequestMapping("/api/admin/donnees")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class GestionDonneesController {

    private final AdminMetaService adminMetaService;
    private final ReferentielLookupService referentielLookupService;
    private final FichierUploadService fichierUploadService;
    private final ProjetService projetService;
    private final RegionService regionService;
    private final SecteurService secteurService;
    private final PalierInvestissementService palierInvestissementService;
    private final PalierEmploiService palierEmploiService;
    private final ProvinceService provinceService;
    private final BrancheService brancheService;
    private final ActiviteService activiteService;
    private final AccordService accordService;
    private final SectionPageService sectionPageService;
    private final FicheSecteurService ficheSecteurService;
    private final FicheRegionService ficheRegionService;
    private final OrganisationService organisationService;
    private final PartenaireService partenaireService;
    private final ProduitFinancierService produitFinancierService;
    private final MecanismeFinancementService mecanismeFinancementService;
    private final ProcedureReglementationService procedureReglementationService;
    private final RapportReglementationService rapportReglementationService;
    private final RapportIncitationService rapportIncitationService;
    private final PaysService paysService;
    private final TypeAccordService typeAccordService;
    private final TypeReferentielService typeReferentielService;
    private final MetierAvenirService metierAvenirService;
    private final DocumentReglementationService documentReglementationService;
    private final CacheVersionService cacheVersionService;

    @GetMapping("/meta")
    public Map<String, String> meta() {
        return adminMetaService.entityTypes();
    }

    @GetMapping("/lookups")
    public Map<String, Object> lookups() {
        return referentielLookupService.all();
    }

    @PostMapping("/fichier")
    public Map<String, String> uploadFichier(@RequestParam("file") MultipartFile file) {
        return fichierUploadService.uploadImage(file);
    }

    @PostMapping("/fichier-document")
    public Map<String, String> uploadFichierDocument(@RequestParam("file") MultipartFile file) {
        return fichierUploadService.uploadDocument(file);
    }

    @PostMapping("/cache/invalidate")
    public Map<String, Object> invalidateCache() {
        cacheVersionService.bump();
        return cacheVersionService.currentVersion();
    }

    @GetMapping("/projets") public List<Projet> listProjets() { return projetService.findAll(); }
    @GetMapping("/projets/{id}") public Projet getProjet(@PathVariable String id) { return projetService.findById(id); }
    @PostMapping("/projets") public Projet createProjet(@RequestBody Projet projet) { return projetService.save(projet); }
    @PutMapping("/projets/{id}") public Projet updateProjet(@PathVariable String id, @RequestBody Projet projet) { projet.setId(id); return projetService.save(projet); }
    @DeleteMapping("/projets/{id}") public void deleteProjet(@PathVariable String id) { projetService.deleteById(id); }

    @GetMapping("/regions") public List<Region> listRegions() { return regionService.findAll(); }
    @PostMapping("/regions") public Region createRegion(@RequestBody Region region) { return regionService.save(region); }
    @PutMapping("/regions/{id}") public Region updateRegion(@PathVariable String id, @RequestBody Region region) { region.setId(id); return regionService.save(region); }
    @DeleteMapping("/regions/{id}") public void deleteRegion(@PathVariable String id) { regionService.deleteById(id); }

    @GetMapping("/secteurs") public List<Secteur> listSecteurs() { return secteurService.findAll(); }
    @PostMapping("/secteurs") public Secteur createSecteur(@RequestBody Secteur secteur) { return secteurService.save(secteur); }
    @PutMapping("/secteurs/{id}") public Secteur updateSecteur(@PathVariable String id, @RequestBody Secteur secteur) { secteur.setId(id); return secteurService.save(secteur); }
    @DeleteMapping("/secteurs/{id}") public void deleteSecteur(@PathVariable String id) { secteurService.deleteById(id); }

    @GetMapping("/paliers-investissement") public List<PalierInvestissement> listPaliersInv() { return palierInvestissementService.findAll(); }
    @PostMapping("/paliers-investissement") public PalierInvestissement createPalierInv(@RequestBody PalierInvestissement palier) { return palierInvestissementService.save(palier); }
    @PutMapping("/paliers-investissement/{id}") public PalierInvestissement updatePalierInv(@PathVariable String id, @RequestBody PalierInvestissement palier) { palier.setId(id); return palierInvestissementService.save(palier); }
    @DeleteMapping("/paliers-investissement/{id}") public void deletePalierInv(@PathVariable String id) { palierInvestissementService.deleteById(id); }

    @GetMapping("/paliers-emploi") public List<PalierEmploi> listPaliersEmp() { return palierEmploiService.findAll(); }
    @PostMapping("/paliers-emploi") public PalierEmploi createPalierEmp(@RequestBody PalierEmploi palier) { return palierEmploiService.save(palier); }
    @PutMapping("/paliers-emploi/{id}") public PalierEmploi updatePalierEmp(@PathVariable String id, @RequestBody PalierEmploi palier) { palier.setId(id); return palierEmploiService.save(palier); }
    @DeleteMapping("/paliers-emploi/{id}") public void deletePalierEmp(@PathVariable String id) { palierEmploiService.deleteById(id); }

    @GetMapping("/provinces") public List<Province> listProvinces() { return provinceService.findAll(); }
    @PostMapping("/provinces") public Province createProvince(@RequestBody Province province) { return provinceService.save(province); }
    @PutMapping("/provinces/{id}") public Province updateProvince(@PathVariable String id, @RequestBody Province province) { province.setId(id); return provinceService.save(province); }
    @DeleteMapping("/provinces/{id}") public void deleteProvince(@PathVariable String id) { provinceService.deleteById(id); }

    @GetMapping("/metiers-avenir") public List<MetierAvenir> listMetiersAvenir() { return metierAvenirService.findAll(); }
    @PostMapping("/metiers-avenir") public MetierAvenir createMetierAvenir(@RequestBody MetierAvenir metier) { return metierAvenirService.save(metier); }
    @PutMapping("/metiers-avenir/{id}") public MetierAvenir updateMetierAvenir(@PathVariable String id, @RequestBody MetierAvenir metier) { metier.setId(id); return metierAvenirService.save(metier); }
    @DeleteMapping("/metiers-avenir/{id}") public void deleteMetierAvenir(@PathVariable String id) { metierAvenirService.deleteById(id); }

    @GetMapping("/branches") public List<Branche> listBranches() { return brancheService.findAll(); }
    @PostMapping("/branches") public Branche createBranche(@RequestBody Branche branche) { return brancheService.save(branche); }
    @PutMapping("/branches/{id}") public Branche updateBranche(@PathVariable String id, @RequestBody Branche branche) { branche.setId(id); return brancheService.save(branche); }
    @DeleteMapping("/branches/{id}") public void deleteBranche(@PathVariable String id) { brancheService.deleteById(id); }

    @GetMapping("/activites") public List<Activite> listActivites() { return activiteService.findAll(); }
    @PostMapping("/activites") public Activite createActivite(@RequestBody Activite activite) { return activiteService.save(activite); }
    @PutMapping("/activites/{id}") public Activite updateActivite(@PathVariable String id, @RequestBody Activite activite) { activite.setId(id); return activiteService.save(activite); }
    @DeleteMapping("/activites/{id}") public void deleteActivite(@PathVariable String id) { activiteService.deleteById(id); }

    @GetMapping("/accords") public List<Accord> listAccords() { return accordService.findAll(); }
    @PostMapping("/accords") public Accord createAccord(@RequestBody Accord accord) { return accordService.save(accord); }
    @PutMapping("/accords/{id}") public Accord updateAccord(@PathVariable String id, @RequestBody Accord accord) { accord.setId(id); return accordService.save(accord); }
    @DeleteMapping("/accords/{id}") public void deleteAccord(@PathVariable String id) { accordService.deleteById(id); }

    @GetMapping("/sections-page") public List<PageContent> listPageContents() { return sectionPageService.findAll(); }
    @PostMapping("/sections-page") public PageContent createPageContent(@RequestBody PageContent page) { return sectionPageService.save(page); }
    @PutMapping("/sections-page/{id}") public PageContent updatePageContent(@PathVariable String id, @RequestBody PageContent page) { page.setId(id); return sectionPageService.save(page); }
    @DeleteMapping("/sections-page/{id}") public void deletePageContent(@PathVariable String id) { sectionPageService.deleteById(id); }

    @GetMapping("/fiches-secteurs") public List<FicheSecteur> listFicheSecteurs() { return ficheSecteurService.findAll(); }
    @PostMapping("/fiches-secteurs") public FicheSecteur createFicheSecteur(@RequestBody FicheSecteur fiche) { return ficheSecteurService.save(fiche); }
    @PutMapping("/fiches-secteurs/{id}") public FicheSecteur updateFicheSecteur(@PathVariable String id, @RequestBody FicheSecteur fiche) { fiche.setId(id); return ficheSecteurService.save(fiche); }
    @DeleteMapping("/fiches-secteurs/{id}") public void deleteFicheSecteur(@PathVariable String id) { ficheSecteurService.deleteById(id); }

    @GetMapping("/fiches-regions") public List<FicheRegion> listFicheRegions() { return ficheRegionService.findAll(); }
    @PostMapping("/fiches-regions") public FicheRegion createFicheRegion(@RequestBody FicheRegion fiche) { return ficheRegionService.save(fiche); }
    @PutMapping("/fiches-regions/{id}") public FicheRegion updateFicheRegion(@PathVariable String id, @RequestBody FicheRegion fiche) { fiche.setId(id); return ficheRegionService.save(fiche); }
    @DeleteMapping("/fiches-regions/{id}") public void deleteFicheRegion(@PathVariable String id) { ficheRegionService.deleteById(id); }

    @GetMapping("/organisations") public List<Organisation> listOrganisations() { return organisationService.findAll(); }
    @PostMapping("/organisations") public Organisation createOrganisation(@RequestBody Organisation organisation) { return organisationService.save(organisation); }
    @PutMapping("/organisations/{id}") public Organisation updateOrganisation(@PathVariable String id, @RequestBody Organisation organisation) { organisation.setId(id); return organisationService.save(organisation); }
    @DeleteMapping("/organisations/{id}") public void deleteOrganisation(@PathVariable String id) { organisationService.deleteById(id); }

    @GetMapping("/partenaires") public List<Partenaire> listPartenaires() { return partenaireService.findAll(); }
    @PostMapping("/partenaires") public Partenaire createPartenaire(@RequestBody Partenaire partenaire) { return partenaireService.save(partenaire); }
    @PutMapping("/partenaires/{id}") public Partenaire updatePartenaire(@PathVariable String id, @RequestBody Partenaire partenaire) { partenaire.setId(id); return partenaireService.save(partenaire); }
    @DeleteMapping("/partenaires/{id}") public void deletePartenaire(@PathVariable String id) { partenaireService.deleteById(id); }

    @GetMapping("/solutions-bancaires") public List<ProduitFinancier> listSolutionsBancaires() { return produitFinancierService.findAll(); }
    @PostMapping("/solutions-bancaires") public ProduitFinancier createSolutionBancaire(@RequestBody ProduitFinancier produit) { return produitFinancierService.save(produit); }
    @PutMapping("/solutions-bancaires/{id}") public ProduitFinancier updateSolutionBancaire(@PathVariable String id, @RequestBody ProduitFinancier produit) { produit.setId(id); return produitFinancierService.save(produit); }
    @DeleteMapping("/solutions-bancaires/{id}") public void deleteSolutionBancaire(@PathVariable String id) { produitFinancierService.deleteById(id); }

    @GetMapping("/mecanismes") public List<MecanismeFinancement> listMecanismes() { return mecanismeFinancementService.findAll(); }
    @PostMapping("/mecanismes") public MecanismeFinancement createMecanisme(@RequestBody MecanismeFinancement mecanisme) { return mecanismeFinancementService.save(mecanisme); }
    @PutMapping("/mecanismes/{id}") public MecanismeFinancement updateMecanisme(@PathVariable String id, @RequestBody MecanismeFinancement mecanisme) { mecanisme.setId(id); return mecanismeFinancementService.save(mecanisme); }
    @DeleteMapping("/mecanismes/{id}") public void deleteMecanisme(@PathVariable String id) { mecanismeFinancementService.deleteById(id); }

    @GetMapping("/procedures") public List<ProcedureReglementation> listProcedures() { return procedureReglementationService.findAll(); }
    @PostMapping("/procedures") public ProcedureReglementation createProcedure(@RequestBody ProcedureReglementation procedure) { return procedureReglementationService.save(procedure); }
    @PutMapping("/procedures/{id}") public ProcedureReglementation updateProcedure(@PathVariable String id, @RequestBody ProcedureReglementation procedure) { procedure.setId(id); return procedureReglementationService.save(procedure); }
    @DeleteMapping("/procedures/{id}") public void deleteProcedure(@PathVariable String id) { procedureReglementationService.deleteById(id); }

    @GetMapping("/rapports-reglementation") public List<RapportReglementation> listRapportsReglementation() { return rapportReglementationService.findAll(); }
    @PostMapping("/rapports-reglementation") public RapportReglementation createRapportReglementation(@RequestBody RapportReglementation rapport) { return rapportReglementationService.save(rapport); }
    @PutMapping("/rapports-reglementation/{id}") public RapportReglementation updateRapportReglementation(@PathVariable String id, @RequestBody RapportReglementation rapport) { rapport.setId(id); return rapportReglementationService.save(rapport); }
    @DeleteMapping("/rapports-reglementation/{id}") public void deleteRapportReglementation(@PathVariable String id) { rapportReglementationService.deleteById(id); }

    @GetMapping("/rapports-incitation") public List<RapportIncitation> listRapportsIncitation() { return rapportIncitationService.findAll(); }
    @PostMapping("/rapports-incitation") public RapportIncitation createRapportIncitation(@RequestBody RapportIncitation rapport) { return rapportIncitationService.save(rapport); }
    @PutMapping("/rapports-incitation/{id}") public RapportIncitation updateRapportIncitation(@PathVariable String id, @RequestBody RapportIncitation rapport) { rapport.setId(id); return rapportIncitationService.save(rapport); }
    @DeleteMapping("/rapports-incitation/{id}") public void deleteRapportIncitation(@PathVariable String id) { rapportIncitationService.deleteById(id); }

    @GetMapping("/pays") public List<Pays> listPays() { return paysService.findAll(); }
    @PostMapping("/pays") public Pays createPays(@RequestBody Pays pays) { return paysService.save(pays); }
    @PutMapping("/pays/{id}") public Pays updatePays(@PathVariable String id, @RequestBody Pays pays) { pays.setId(id); return paysService.save(pays); }
    @DeleteMapping("/pays/{id}") public void deletePays(@PathVariable String id) { paysService.deleteById(id); }

    @GetMapping("/types-accord") public List<TypeAccord> listTypesAccord() { return typeAccordService.findAll(); }
    @PostMapping("/types-accord") public TypeAccord createTypeAccord(@RequestBody TypeAccord type) { return typeAccordService.save(type); }
    @PutMapping("/types-accord/{id}") public TypeAccord updateTypeAccord(@PathVariable String id, @RequestBody TypeAccord type) { type.setId(id); return typeAccordService.save(type); }
    @DeleteMapping("/types-accord/{id}") public void deleteTypeAccord(@PathVariable String id) { typeAccordService.deleteById(id); }

    @GetMapping("/types-referentiel") public List<TypeReferentiel> listTypesReferentiel() { return typeReferentielService.findAll(); }
    @PostMapping("/types-referentiel") public TypeReferentiel createTypeReferentiel(@RequestBody TypeReferentiel type) { return typeReferentielService.save(type); }
    @PutMapping("/types-referentiel/{id}") public TypeReferentiel updateTypeReferentiel(@PathVariable String id, @RequestBody TypeReferentiel type) { type.setId(id); return typeReferentielService.save(type); }
    @DeleteMapping("/types-referentiel/{id}") public void deleteTypeReferentiel(@PathVariable String id) { typeReferentielService.deleteById(id); }

    @GetMapping("/documents-reglementation") public List<DocumentReglementation> listDocumentsReglementation() { return documentReglementationService.findAll(); }
    @PostMapping("/documents-reglementation") public DocumentReglementation createDocumentReglementation(@RequestBody DocumentReglementation doc) { return documentReglementationService.save(doc); }
    @PutMapping("/documents-reglementation/{id}") public DocumentReglementation updateDocumentReglementation(@PathVariable String id, @RequestBody DocumentReglementation doc) { doc.setId(id); return documentReglementationService.save(doc); }
    @DeleteMapping("/documents-reglementation/{id}") public void deleteDocumentReglementation(@PathVariable String id) { documentReglementationService.deleteById(id); }
}

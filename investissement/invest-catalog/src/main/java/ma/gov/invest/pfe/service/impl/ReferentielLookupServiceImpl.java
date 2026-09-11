package ma.gov.invest.pfe.service.impl;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import ma.gov.invest.pfe.entity.TypeReferentiel.Groupe;
import ma.gov.invest.pfe.repository.BrancheRepository;
import ma.gov.invest.pfe.repository.OrganisationRepository;
import ma.gov.invest.pfe.repository.PalierEmploiRepository;
import ma.gov.invest.pfe.repository.PalierInvestissementRepository;
import ma.gov.invest.pfe.repository.PaysRepository;
import ma.gov.invest.pfe.repository.ProcedureReglementationRepository;
import ma.gov.invest.pfe.repository.ProvinceRepository;
import ma.gov.invest.pfe.repository.RegionRepository;
import ma.gov.invest.pfe.repository.SecteurRepository;
import ma.gov.invest.pfe.repository.TypeAccordRepository;
import ma.gov.invest.pfe.repository.TypeReferentielRepository;
import ma.gov.invest.pfe.service.ReferentielLookupService;

/**
 * Builds admin select options. Each key is loaded independently so a missing table
 * on one service (e.g. {@code pays} on catalog) does not empty secteurs/regions.
 */
@Service
public class ReferentielLookupServiceImpl implements ReferentielLookupService {

    private static final Logger log = LoggerFactory.getLogger(ReferentielLookupServiceImpl.class);

    private final RegionRepository regionRepository;
    private final SecteurRepository secteurRepository;
    private final ProvinceRepository provinceRepository;
    private final OrganisationRepository organisationRepository;
    private final PaysRepository paysRepository;
    private final TypeAccordRepository typeAccordRepository;
    private final PalierInvestissementRepository palierInvestissementRepository;
    private final PalierEmploiRepository palierEmploiRepository;
    private final BrancheRepository brancheRepository;
    private final TypeReferentielRepository typeReferentielRepository;
    private final ProcedureReglementationRepository procedureReglementationRepository;

    public ReferentielLookupServiceImpl(
        RegionRepository regionRepository,
        SecteurRepository secteurRepository,
        ProvinceRepository provinceRepository,
        OrganisationRepository organisationRepository,
        PaysRepository paysRepository,
        TypeAccordRepository typeAccordRepository,
        PalierInvestissementRepository palierInvestissementRepository,
        PalierEmploiRepository palierEmploiRepository,
        BrancheRepository brancheRepository,
        TypeReferentielRepository typeReferentielRepository,
        ProcedureReglementationRepository procedureReglementationRepository) {
        this.regionRepository = regionRepository;
        this.secteurRepository = secteurRepository;
        this.provinceRepository = provinceRepository;
        this.organisationRepository = organisationRepository;
        this.paysRepository = paysRepository;
        this.typeAccordRepository = typeAccordRepository;
        this.palierInvestissementRepository = palierInvestissementRepository;
        this.palierEmploiRepository = palierEmploiRepository;
        this.brancheRepository = brancheRepository;
        this.typeReferentielRepository = typeReferentielRepository;
        this.procedureReglementationRepository = procedureReglementationRepository;
    }

    @Override
    public Map<String, Object> all() {
        Map<String, Object> out = new LinkedHashMap<>();
        putSafe(out, "regions", () -> regionRepository.findAll().stream().map(r -> opt(r.getId(), r.getName())).toList());
        putSafe(out, "secteurs", () -> secteurRepository.findAll().stream().map(s -> opt(s.getId(), s.getName())).toList());
        putSafe(out, "provinces", () -> provinceRepository.findAll().stream().map(this::provinceOpt).toList());
        putSafe(out, "organisations", () -> organisationRepository.findAll().stream().map(b -> opt(b.getId(), b.getTitle())).toList());
        putSafe(out, "pays", () -> paysRepository.findAll().stream().map(p -> opt(p.getId(), p.getName())).toList());
        putSafe(out, "typeAccords", () -> typeAccordRepository.findAll().stream().map(t -> opt(t.getId(), t.getName())).toList());
        putSafe(out, "paliersInvestissement", () -> palierInvestissementRepository.findAll().stream()
            .map(t -> opt(t.getId(), t.getName())).toList());
        putSafe(out, "paliersEmploi", () -> palierEmploiRepository.findAll().stream()
            .map(t -> opt(t.getId(), t.getName())).toList());
        putSafe(out, "secteursTpme", () -> secteurRepository.findAll().stream()
            .filter(s -> s.isPrimeTpme())
            .map(s -> opt(s.getId(), s.getName()))
            .toList());
        putSafe(out, "branches", () -> brancheRepository.findAll().stream().map(b -> opt(b.getId(), b.getTitle())).toList());
        putSafe(out, "typeEservice", () -> typeReferentielRepository.findAll().stream()
            .filter(t -> t.getGroupe() == Groupe.TYPE_ESERVICE)
            .map(t -> opt(t.getId(), t.getName())).toList());
        putSafe(out, "typeInfra", () -> typeReferentielRepository.findAll().stream()
            .filter(t -> t.getGroupe() == Groupe.TYPE_INFRASTRUCTURE)
            .map(t -> opt(t.getId(), t.getName())).toList());
        putSafe(out, "typeSoutien", () -> lookupByGroupe(Groupe.TYPE_SOUTIEN));
        putSafe(out, "typeOrganisme", () -> lookupByGroupe(Groupe.TYPE_ORGANISME));
        putSafe(out, "cibleNormalise", () -> lookupByGroupe(Groupe.CIBLE_NORMALISE));
        putSafe(out, "organismeMecanisme", () -> lookupByGroupe(Groupe.ORGANISME));
        putSafe(out, "institutionBancaire", () -> lookupByGroupe(Groupe.INSTITUTION_BANCAIRE));
        putSafe(out, "produitBancaire", () -> lookupByGroupe(Groupe.PRODUIT_BANCAIRE));
        putSafe(out, "typeBanque", () -> lookupByGroupe(Groupe.TYPE_BANQUE));
        putSafe(out, "typeProduitBancaire", () -> lookupByGroupe(Groupe.TYPE_PRODUIT_BANCAIRE));
        putSafe(out, "procedures", () -> procedureReglementationRepository.findAll().stream()
            .map(p -> opt(p.getId(), p.getTitle())).toList());
        out.put("referentielGroupes", List.of(
            opt("TYPE_ESERVICE", "Type e-service"),
            opt("TYPE_INFRASTRUCTURE", "Type infrastructure"),
            opt("TYPE_SOUTIEN", "Type de soutien"),
            opt("TYPE_ORGANISME", "Type d'organisme"),
            opt("CIBLE_NORMALISE", "Cible normalisée"),
            opt("ORGANISME", "Organisme"),
            opt("INSTITUTION_BANCAIRE", "Institution bancaire"),
            opt("PRODUIT_BANCAIRE", "Produit bancaire"),
            opt("TYPE_BANQUE", "Type de banque"),
            opt("TYPE_PRODUIT_BANCAIRE", "Type de produit bancaire")
        ));
        out.put("pageTypes", List.of(
            opt("HERO_LANDING", "Accueil — Hero"),
            opt("HERO_OPPORTUNITES", "Opportunités — Hero"),
            opt("PRET_INVESTIR", "Opportunités — Prêt à investir"),
            opt("DESTINATION_LANDING", "Accueil — Destinations"),
            opt("HISTOIRES_LANDING", "Accueil — Histoires"),
            opt("EVENEMENTS_LANDING", "Accueil — Événements"),
            opt("REGION_EN_CHIFFRES", "Région — En chiffres"),
            opt("ESERVICE", "E-services"),
            opt("INFRASTRUCTURE", "Infrastructures"),
            opt("ACCORDS_PAGE", "Accords — Hero"),
            opt("HERO_INFRASTRUCTURE", "Infrastructures — Hero"),
            opt("HERO_FINANCEMENT", "Financement & fiscalité — Hero"),
            opt("HERO_REGLEMENTATION", "Réglementation — Hero"),
            opt("HERO_ESERVICE", "E-services — Hero"),
            opt("FISCALITE_SECTION", "Fiscalité — Section")
        ));
        return out;
    }

    private void putSafe(Map<String, Object> out, String key, Supplier<Object> supplier) {
        try {
            out.put(key, supplier.get());
        } catch (Exception ex) {
            log.warn("Lookup '{}' unavailable on this service: {}", key, ex.toString());
            out.put(key, List.of());
        }
    }

    private List<Map<String, String>> lookupByGroupe(Groupe groupe) {
        return typeReferentielRepository.findByGroupeOrderByNameAsc(groupe).stream()
            .map(t -> opt(t.getId(), t.getName()))
            .toList();
    }

    private Map<String, String> provinceOpt(ma.gov.invest.pfe.entity.Province p) {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("label", p.getTitle() != null ? p.getTitle() : p.getId());
        String rid = p.getRegionId();
        if (rid != null && !rid.isBlank()) {
            m.put("regionId", rid);
        }
        return m;
    }

    private Map<String, String> opt(String id, String label) {
        return Map.of("id", id, "label", label != null ? label : id);
    }
}

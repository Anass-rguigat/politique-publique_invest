package ma.gov.invest.pfe.mapper;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.entity.Organisation;
import ma.gov.invest.pfe.entity.Projet;

@Component
@RequiredArgsConstructor
public class ProjetMapper {

    public Map<String, Object> toPortailDto(Projet projet) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", projet.getId());
        map.put("reference_projet", text(
            projet.getReferenceProjet() != null && !projet.getReferenceProjet().isBlank()
                ? projet.getReferenceProjet()
                : projet.getTitle()));
        putIfPresent(map, "intitule_projet", projet.getIntituleProjet());
        putIfPresent(map, "description", projet.getDescription());
        putIfPresent(map, "secteur", projet.getLibelleSecteur());
        putIfPresent(map, "sous_secteur", projet.getSousSecteur());
        putIfPresent(map, "produit_service", projet.getProduitService());
        putIfPresent(map, "classification_produit", projet.getClassificationProduit());
        putIfPresent(map, "emplois_directs", projet.getEmploisDirects());
        putIfPresent(map, "code_sh", projet.getCodeSh());
        putIfPresent(map, "opportunite", projet.getOpportunite());
        putIfPresent(map, "clients_cible", projet.getClientsCible());
        putIfPresent(map, "ca_investissement", projet.getCaInvestissement());
        putIfPresent(map, "marge_brute", projet.getMargeBrute());
        putIfPresent(map, "montant_investissement", projet.getMontantInvestissement());
        putIfPresent(map, "estimation_tri_moyen_pct", projet.getEstimationTriMoyenPct());
        putIfPresent(map, "delai_roi", projet.getDelaiRoi());
        putIfPresent(map, "ebe", projet.getEbe());
        putIfPresent(map, "ebitda", projet.getEbitda());
        putIfPresent(map, "indicateur_type", projet.getIndicateurType());
        putIfPresent(map, "indicateur_valeur", projet.getIndicateurValeur());
        putIfPresent(map, "statut_foncier", projet.getStatutFoncier());
        putIfPresent(map, "type_foncier", projet.getTypeFoncier());
        putIfPresent(map, "disponibilite_foncier", projet.getDisponibiliteFoncier());
        putIfPresent(map, "superficie_m2_ha", projet.getSuperficieM2Ha());
        putIfPresent(map, "marche_vise", projet.getMarcheVise());
        putIfPresent(map, "analyse_sectorielle", projet.getAnalyseSectorielle());
        putIfPresent(map, "caractere_innovant", projet.getCaractereInnovant());
        putIfPresent(map, "imports", projet.getImports());
        putIfPresent(map, "principaux_pays_importation_maroc", projet.getPrincipauxPaysImportationMaroc());
        putIfPresent(map, "capacite_production_annuelle", projet.getCapaciteProductionAnnuelle());
        putIfPresent(map, "fournisseurs_potentiels", projet.getFournisseursPotentiels());
        putIfPresent(map, "equipements_necessaires", projet.getEquipementsNecessaires());
        putIfPresent(map, "parties_prenantes", projet.getPartiesPrenantes());
        putIfPresent(map, "subventions", projet.getSubventions());
        putIfPresent(map, "aide_formation", projet.getAideFormation());
        putIfPresent(map, "programme_financement", projet.getProgrammeFinancement());
        putIfPresent(map, "norme_certificat_savoir_faire", projet.getNormeCertificatSavoirFaire());
        putIfPresent(map, "principaux_intrants", projet.getPrincipauxIntrants());
        putIfPresent(map, "connexion_infrastructures", projet.getConnexionInfrastructures());
        putIfPresent(map, "etapes_cles_realisation", projet.getEtapesClesRealisation());
        putIfPresent(map, "commentaires", projet.getCommentaires());
        putIfPresent(map, "etat_disponibilite_projet", projet.getEtatDisponibiliteProjet());
        if (projet.getRegion() != null) {
            map.put("region", projet.getRegion().getName());
            map.put("regionId", projet.getRegion().getId());
        }
        if (projet.getSecteurLie() != null) {
            String name = projet.getSecteurLie().getName();
            map.put("secteur_unifie", name);
            map.put("secteurId", projet.getSecteurLie().getId());
            if (!map.containsKey("secteur") || text((String) map.get("secteur")).isBlank()) {
                map.put("secteur", name);
            }
        }
        if (projet.getOrganisation() != null) {
            Organisation organisation = projet.getOrganisation();
            putIfPresent(map, "organisme_source", organisation.getTitle());
            putIfPresent(map, "contact_regional", organisation.getContact());
            putIfPresent(map, "num_tel", organisation.getNumTel());
            putIfPresent(map, "email", organisation.getEmail());
        }
        if (projet.getProvince() != null) {
            map.put("provinceId", projet.getProvince().getId());
            putIfPresent(map, "province_prefecture", projet.getProvince().getTitle());
        }
        if (projet.getPalierInvestissement() != null) {
            map.put("palier_investissement", projet.getPalierInvestissement().getName());
        }
        if (projet.getPalierEmplois() != null) {
            map.put("palier_emplois", projet.getPalierEmplois().getName());
        }
        return map;
    }

    private void putIfPresent(Map<String, Object> map, String key, String value) {
        if (value != null && !value.isBlank()) {
            map.put(key, value.trim());
        }
    }

    private String text(String value) {
        return value != null ? value : "";
    }
}

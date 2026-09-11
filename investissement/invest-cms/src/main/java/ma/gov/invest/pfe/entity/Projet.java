package ma.gov.invest.pfe.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "projet")
@Getter
@Setter
public class Projet extends BaseEntity {

    @Column(length = 300)
    private String title;

    @Column(name = "reference_projet", length = 120)
    private String referenceProjet;

    @Column(name = "intitule_projet", length = 500)
    private String intituleProjet;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "secteur", length = 200)
    private String libelleSecteur;

    @Column(name = "sous_secteur", length = 200)
    private String sousSecteur;

    @Column(name = "produit_service", length = 300)
    private String produitService;

    @Column(name = "code_sh", length = 80)
    private String codeSh;

    @Column(name = "classification_produit", length = 80)
    private String classificationProduit;

    @Column(name = "emplois_directs", length = 255)
    private String emploisDirects;

    @Column(columnDefinition = "TEXT")
    private String opportunite;

    @Column(name = "clients_cible", columnDefinition = "TEXT")
    private String clientsCible;

    @Column(name = "ca_investissement", length = 300)
    private String caInvestissement;

    @Column(name = "marge_brute", length = 80)
    private String margeBrute;

    @Column(name = "montant_investissement", length = 120)
    private String montantInvestissement;

    @Column(name = "estimation_tri", length = 80)
    private String estimationTriMoyenPct;

    @Column(name = "delai_roi", length = 80)
    private String delaiRoi;

    @Column(length = 80)
    private String ebe;

    @Column(length = 80)
    private String ebitda;

    @Column(name = "indicateur_type", length = 120)
    private String indicateurType;

    @Column(name = "indicateur_valeur", length = 120)
    private String indicateurValeur;

    @Column(name = "statut_foncier", length = 120)
    private String statutFoncier;

    @Column(name = "type_foncier", length = 120)
    private String typeFoncier;

    @Column(name = "disponibilite_foncier", length = 120)
    private String disponibiliteFoncier;

    @Column(name = "superficie", length = 80)
    private String superficieM2Ha;

    @Column(name = "marche_vise", columnDefinition = "TEXT")
    private String marcheVise;

    @Column(name = "analyse_sectorielle", columnDefinition = "TEXT")
    private String analyseSectorielle;

    @Column(name = "caractere_innovant", columnDefinition = "TEXT")
    private String caractereInnovant;

    @Column(columnDefinition = "TEXT")
    private String imports;

    @Column(name = "pays_import", columnDefinition = "TEXT")
    private String principauxPaysImportationMaroc;

    @Column(name = "capacite_production", columnDefinition = "TEXT")
    private String capaciteProductionAnnuelle;

    @Column(name = "fournisseurs_potentiels", columnDefinition = "TEXT")
    private String fournisseursPotentiels;

    @Column(name = "equipements_necessaires", columnDefinition = "TEXT")
    private String equipementsNecessaires;

    @Column(name = "parties_prenantes", columnDefinition = "TEXT")
    private String partiesPrenantes;

    @Column(columnDefinition = "TEXT")
    private String subventions;

    @Column(name = "aide_formation", columnDefinition = "TEXT")
    private String aideFormation;

    @Column(name = "programme_financement", columnDefinition = "TEXT")
    private String programmeFinancement;

    @Column(name = "norme_certificat", columnDefinition = "TEXT")
    private String normeCertificatSavoirFaire;

    @Column(name = "principaux_intrants", columnDefinition = "TEXT")
    private String principauxIntrants;

    @Column(name = "connexion_infrastructures", columnDefinition = "TEXT")
    private String connexionInfrastructures;

    @Column(name = "etapes_cles", columnDefinition = "TEXT")
    private String etapesClesRealisation;

    @Column(columnDefinition = "TEXT")
    private String commentaires;

    @Column(name = "etat_disponibilite", length = 120)
    private String etatDisponibiliteProjet;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id")
    private Region region;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "secteur_id")
    private Secteur secteurLie;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organisation_id")
    private Organisation organisation;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "palier_investissement_id")
    private PalierInvestissement palierInvestissement;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "palier_emplois_id")
    private PalierEmploi palierEmplois;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "province_id")
    private Province province;

    @Transient private String regionId;
    @Transient private String secteurId;
    @Transient private String organisationId;
    @Transient private String palierInvestissementId;
    @Transient private String palierEmploisId;
    @Transient private String provinceId;

    @JsonProperty("provinceId")
    public String getProvinceId() {
        if (provinceId != null) return provinceId;
        return province != null ? province.getId() : null;
    }

    @JsonProperty("provinceId")
    public void setProvinceId(String id) {
        this.provinceId = id;
    }

    @JsonProperty("regionId")
    public String getRegionId() {
        if (regionId != null) return regionId;
        return region != null ? region.getId() : null;
    }

    @JsonProperty("regionId")
    public void setRegionId(String id) { this.regionId = id; }

    @JsonProperty("secteurId")
    public String getSecteurId() {
        if (secteurId != null) return secteurId;
        return secteurLie != null ? secteurLie.getId() : null;
    }

    @JsonProperty("secteurId")
    public void setSecteurId(String id) { this.secteurId = id; }

    @JsonProperty("organisationId")
    public String getOrganisationId() {
        if (organisationId != null) return organisationId;
        return organisation != null ? organisation.getId() : null;
    }

    @JsonProperty("organisationId")
    public void setOrganisationId(String id) { this.organisationId = id; }

    @JsonProperty("palierInvestissementId")
    public String getPalierInvestissementId() {
        if (palierInvestissementId != null) return palierInvestissementId;
        return palierInvestissement != null ? palierInvestissement.getId() : null;
    }

    @JsonProperty("palierInvestissementId")
    public void setPalierInvestissementId(String id) { this.palierInvestissementId = id; }

    @JsonProperty("palierEmploisId")
    public String getPalierEmploisId() {
        if (palierEmploisId != null) return palierEmploisId;
        return palierEmplois != null ? palierEmplois.getId() : null;
    }

    @JsonProperty("palierEmploisId")
    public void setPalierEmploisId(String id) { this.palierEmploisId = id; }
}

package ma.gov.invest.pfe.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "section_page")
@Getter
@Setter
public class PageContent extends BaseEntity {

    public enum PageType {
        HERO_LANDING,
        HERO_OPPORTUNITES,
        PRET_INVESTIR,
        DESTINATION_LANDING,
        HISTOIRES_LANDING,
        EVENEMENTS_LANDING,
        INCITATIONS_SECTEUR,
        REGION_EN_CHIFFRES,
        ESERVICE,
        INFRASTRUCTURE,
        ACCORDS_PAGE,
        HERO_INFRASTRUCTURE,
        HERO_FINANCEMENT,
        HERO_FISCALITE,
        HERO_REGLEMENTATION,
        HERO_ESERVICE,
        FISCALITE_SECTION,
        HERO_CHARTE,
        HERO_TPME,
        STATIC_PAGE
    }

    @Enumerated(EnumType.STRING)
    @Column(name = "page_type", nullable = false, length = 40)
    private PageType pageType;

    @Column(length = 300)
    private String title;

    @Column(name = "subtitle", length = 300)
    private String subtitle;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "label_1", length = 120)
    private String label1;
    @Column(name = "value_1", length = 120)
    private String value1;
    @Column(name = "label_2", length = 120)
    private String label2;
    @Column(name = "value_2", length = 120)
    private String value2;
    @Column(name = "label_3", length = 120)
    private String label3;
    @Column(name = "value_3", length = 120)
    private String value3;
    @Column(name = "label_4", length = 120)
    private String label4;
    @Column(name = "value_4", length = 120)
    private String value4;

    @Column(name = "link_uri", length = 500)
    private String linkUri;

    @Column(name = "event_date", length = 40)
    private String eventDate;

    @Column(name = "speaker_name", length = 200)
    private String speakerName;

    @Column(name = "website", length = 500)
    private String website;

    @Column(name = "fichier_image", length = 500)
    private String fichierImage;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id")
    private Region region;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "type_eservice_id")
    private TypeReferentiel typeEservice;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "type_infra_id")
    private TypeReferentiel typeInfra;

    @Transient private String regionId;
    @Transient private String typeEserviceId;
    @Transient private String typeInfraId;

    @JsonProperty(value = "imageUrl", access = JsonProperty.Access.READ_ONLY)
    public String getImageUrl() {
        return fichierImage;
    }

    @JsonProperty("fichierImage")
    public String getFichierImage() {
        return fichierImage;
    }

    @JsonProperty("fichierImage")
    public void setFichierImage(String path) {
        this.fichierImage = path;
    }

    @JsonProperty("regionId")
    public String getRegionId() {
        if (regionId != null) return regionId;
        return region != null ? region.getId() : null;
    }

    @JsonProperty("regionId")
    public void setRegionId(String id) { this.regionId = id; }

    @JsonProperty("typeEserviceId")
    public String getTypeEserviceId() {
        if (typeEserviceId != null) return typeEserviceId;
        return typeEservice != null ? typeEservice.getId() : null;
    }

    @JsonProperty("typeEserviceId")
    public void setTypeEserviceId(String id) { this.typeEserviceId = id; }

    @JsonProperty("typeInfraId")
    public String getTypeInfraId() {
        if (typeInfraId != null) return typeInfraId;
        return typeInfra != null ? typeInfra.getId() : null;
    }

    @JsonProperty("typeInfraId")
    public void setTypeInfraId(String id) { this.typeInfraId = id; }
}

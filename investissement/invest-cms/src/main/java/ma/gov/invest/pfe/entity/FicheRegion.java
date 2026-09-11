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
@Table(name = "fiche_region")
@Getter
@Setter
public class FicheRegion extends BaseEntity {
    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 200)
    private String slug;

    @Column(length = 300)
    private String tagline;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "stats_label_1", length = 120)
    private String statsLabel1;
    @Column(name = "stats_value_1", length = 80)
    private String statsValue1;
    @Column(name = "stats_label_2", length = 120)
    private String statsLabel2;
    @Column(name = "stats_value_2", length = 80)
    private String statsValue2;
    @Column(name = "stats_label_3", length = 120)
    private String statsLabel3;
    @Column(name = "stats_value_3", length = 80)
    private String statsValue3;
    @Column(name = "stats_label_4", length = 120)
    private String statsLabel4;
    @Column(name = "stats_value_4", length = 80)
    private String statsValue4;

    @Column(name = "fichier_image", length = 500)
    private String fichierImage;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id")
    private Region region;

    @Transient
    private String regionId;

    @JsonProperty("regionId")
    public String getRegionId() {
        if (regionId != null) return regionId;
        return region != null ? region.getId() : null;
    }

    @JsonProperty("regionId")
    public void setRegionId(String id) {
        this.regionId = id;
    }

    @JsonProperty("heroImageUrl")
    public String getHeroImageUrl() {
        return fichierImage;
    }

    @JsonProperty("heroImageUrl")
    public void setHeroImageUrl(String url) {
        this.fichierImage = url;
    }
}

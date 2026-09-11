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
@Table(name = "province")
@Getter
@Setter
public class Province extends BaseEntity {
    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "categorie", length = 80)
    private String categorie;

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
}

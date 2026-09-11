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
@Table(name = "accord")
@Getter
@Setter
public class Accord extends BaseEntity {
    @Column(nullable = false, length = 300)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "lien_uri", length = 500)
    private String lienUri;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pays_id")
    private Pays pays;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "type_accord_id")
    private TypeAccord typeAccord;

    @Transient private String paysId;
    @Transient private String typeAccordId;

    @JsonProperty("paysId")
    public String getPaysId() {
        if (paysId != null) return paysId;
        return pays != null ? pays.getId() : null;
    }

    @JsonProperty("paysId")
    public void setPaysId(String id) { this.paysId = id; }

    @JsonProperty("typeAccordId")
    public String getTypeAccordId() {
        if (typeAccordId != null) return typeAccordId;
        return typeAccord != null ? typeAccord.getId() : null;
    }

    @JsonProperty("typeAccordId")
    public void setTypeAccordId(String id) { this.typeAccordId = id; }
}

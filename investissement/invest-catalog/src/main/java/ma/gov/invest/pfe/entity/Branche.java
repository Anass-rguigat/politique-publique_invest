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
@Table(name = "branche")
@Getter
@Setter
public class Branche extends BaseEntity {
    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "secteur_id")
    private Secteur secteur;

    @Transient
    private String secteurId;

    @JsonProperty("secteurId")
    public String getSecteurId() {
        if (secteurId != null) return secteurId;
        return secteur != null ? secteur.getId() : null;
    }

    @JsonProperty("secteurId")
    public void setSecteurId(String id) {
        this.secteurId = id;
    }
}

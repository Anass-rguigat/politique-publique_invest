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
@Table(name = "activite")
@Getter
@Setter
public class Activite extends BaseEntity {
    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branche_id")
    private Branche branche;

    @Transient
    private String brancheId;

    @JsonProperty("brancheId")
    public String getBrancheId() {
        if (brancheId != null) return brancheId;
        return branche != null ? branche.getId() : null;
    }

    @JsonProperty("brancheId")
    public void setBrancheId(String id) {
        this.brancheId = id;
    }
}

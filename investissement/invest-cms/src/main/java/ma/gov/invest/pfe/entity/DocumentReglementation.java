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
@Table(name = "document_reglementation")
@Getter
@Setter
public class DocumentReglementation extends BaseEntity {

    @Column(nullable = false, length = 500)
    private String title;

    @Column(name = "fichier_uri", length = 500)
    private String fichierUri;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "procedure_id")
    private ProcedureReglementation procedure;

    @Transient
    private String procedureId;

    @JsonProperty("procedureId")
    public String getProcedureId() {
        if (procedureId != null) {
            return procedureId;
        }
        return procedure != null ? procedure.getId() : null;
    }

    @JsonProperty("procedureId")
    public void setProcedureId(String id) {
        this.procedureId = id;
    }
}

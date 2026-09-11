package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "procedure_reglementation")
@Getter
@Setter
public class ProcedureReglementation extends BaseEntity {
    @Column(nullable = false, length = 300)
    private String title;
}

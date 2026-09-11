package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "palier_investissement")
@Getter
@Setter
public class PalierInvestissement extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String name;
}

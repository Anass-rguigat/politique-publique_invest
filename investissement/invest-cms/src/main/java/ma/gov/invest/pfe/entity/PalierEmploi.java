package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "palier_emploi")
@Getter
@Setter
public class PalierEmploi extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String name;
}

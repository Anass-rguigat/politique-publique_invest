package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "metier_avenir")
@Getter
@Setter
public class MetierAvenir extends BaseEntity {
    @Column(nullable = false, length = 200)
    private String name;
}

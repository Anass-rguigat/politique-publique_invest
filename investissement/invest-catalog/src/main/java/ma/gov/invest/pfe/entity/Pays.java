package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "pays")
@Getter
@Setter
public class Pays extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 10)
    private String code;

    @Column(length = 5)
    private String iso2;

    @Column(length = 5)
    private String iso3;
}

package ma.gov.invest.pfe.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "secteur")
@Getter
@Setter
public class Secteur extends BaseEntity {
    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 200)
    private String slug;

    @Column(name = "prime_chart", nullable = false)
    @JsonProperty("primeChart")
    private boolean primeChart;

    @Column(name = "prime_tpme", nullable = false)
    @JsonProperty("primeTpme")
    private boolean primeTpme;

    @Column(name = "is_tourisme", nullable = false)
    @JsonProperty("tourisme")
    @com.fasterxml.jackson.annotation.JsonAlias({"isTourisme", "is_tourisme"})
    private boolean tourisme;
}

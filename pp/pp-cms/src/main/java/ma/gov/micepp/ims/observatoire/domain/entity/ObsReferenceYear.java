package ma.gov.micepp.ims.observatoire.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "obs_reference_years",
        indexes = @Index(name = "ix_obs_reference_years_year", columnList = "year"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsReferenceYear {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "year", nullable = false, unique = true)
    private Integer year;

    @Column(name = "is_default", nullable = false)
    private Boolean isDefault = false;
}

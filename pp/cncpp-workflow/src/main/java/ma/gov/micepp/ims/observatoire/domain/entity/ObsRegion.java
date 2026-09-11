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
        name = "obs_regions",
        indexes = {
            @Index(name = "ix_obs_regions_slug", columnList = "slug"),
            @Index(name = "ix_obs_regions_map_key", columnList = "map_key")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsRegion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "slug", nullable = false, unique = true, length = 64)
    private String slug;

    @Column(name = "map_key", nullable = false, unique = true, length = 32)
    private String mapKey;

    @Column(name = "label", nullable = false, length = 255)
    private String label;

    @Column(name = "chef_lieu", length = 128)
    private String chefLieu;

    @Column(name = "population_label", length = 32)
    private String populationLabel;

    @Column(name = "rank_national")
    private Integer rankNational;

    @Column(name = "ids_score")
    private Integer idsScore;

    @Column(name = "kpi_pib", length = 32)
    private String kpiPib;

    @Column(name = "kpi_chomage", length = 32)
    private String kpiChomage;

    @Column(name = "kpi_scol", length = 32)
    private String kpiScol;

    @Column(name = "kpi_amo", length = 32)
    private String kpiAmo;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;
}

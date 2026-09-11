package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "rapport_incitation")
@Getter
@Setter
public class RapportIncitation extends BaseEntity {

    @Column(nullable = false, length = 300)
    private String title;

    @Column(length = 300)
    private String subtitle;

    @Column(name = "file_uri", length = 500)
    private String fileUri;

    @Column(name = "fichier_image", length = 500)
    private String fichierImage;
}

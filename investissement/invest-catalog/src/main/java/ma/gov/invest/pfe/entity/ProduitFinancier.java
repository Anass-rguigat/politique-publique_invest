package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "produit_financier")
@Getter
@Setter
public class ProduitFinancier extends BaseEntity {
    @Column(nullable = false, length = 300)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "link_uri", length = 500)
    private String linkUri;

    @Column(name = "fichier_image", length = 500)
    private String fichierImage;

    @Column(name = "institution_id", length = 36)
    private String institutionId;

    @Column(name = "produit_bancaire_id", length = 36)
    private String produitBancaireId;

    @Column(name = "type_banque_id", length = 36)
    private String typeBanqueId;

    @Column(name = "type_produit_id", length = 36)
    private String typeProduitId;
}

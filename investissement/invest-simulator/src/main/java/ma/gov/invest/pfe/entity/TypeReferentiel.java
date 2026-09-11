package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "type_referentiel")
@Getter
@Setter
public class TypeReferentiel extends BaseEntity {

    public enum Groupe {
        TYPE_ESERVICE,
        TYPE_INFRASTRUCTURE,
        TYPE_SOUTIEN,
        TYPE_ORGANISME,
        CIBLE_NORMALISE,
        ORGANISME,
        INSTITUTION_BANCAIRE,
        PRODUIT_BANCAIRE,
        TYPE_BANQUE,
        TYPE_PRODUIT_BANCAIRE
    }

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Groupe groupe;

    @Column(nullable = false, length = 200)
    private String name;
}

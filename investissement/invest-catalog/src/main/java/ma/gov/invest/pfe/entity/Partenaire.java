package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "partenaire")
@Getter
@Setter
public class Partenaire extends BaseEntity {
    @Column(nullable = false, length = 300)
    private String title;

    @Column(name = "link_url", length = 500)
    private String linkUrl;

    @Column(name = "logo_uri", length = 500)
    private String logoUri;
}

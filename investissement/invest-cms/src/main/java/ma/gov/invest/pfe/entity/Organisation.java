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
@Table(name = "organisation")
@Getter
@Setter
public class Organisation extends BaseEntity {
    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 200)
    private String contact;

    @Column(length = 80)
    private String numTel;

    @Column(length = 160)
    private String email;
}

package ma.gov.invest.pfe.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "type_accord")
@Getter
@Setter
public class TypeAccord extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String name;
}

package ma.gov.micepp.ims.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(
        name = "departments",
        indexes = {
            @Index(name = "ix_departments_is_archived", columnList = "is_archived"),
            @Index(name = "ix_departments_archived_at", columnList = "archived_at")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "name", nullable = false, unique = true, length = 512)
    private String name;

    @Column(name = "abbr", nullable = false, length = 16)
    private String abbr = "";

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "is_archived", nullable = false)
    private Boolean archived = false;

    @Column(name = "archived_at")
    private Instant archivedAt;
}

package ma.gov.micepp.ims.observatoire.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.gov.micepp.ims.domain.entity.Department;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(
        name = "obs_domains",
        indexes = {
            @Index(name = "ix_obs_domains_slug", columnList = "slug"),
            @Index(name = "ix_obs_domains_department_id", columnList = "department_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsDomain {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "slug", nullable = false, unique = true, length = 64)
    private String slug;

    @Column(name = "label", nullable = false, length = 255)
    private String label;

    @Column(name = "icon_key", nullable = false, length = 64)
    private String iconKey = "folder";

    @Column(name = "intro_short", columnDefinition = "TEXT")
    private String introShort;

    @Column(name = "department_id", nullable = false, insertable = false, updatable = false)
    private Integer departmentId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "domain", fetch = FetchType.LAZY)
    private List<ObsPolicy> policies = new ArrayList<>();

    @OneToMany(mappedBy = "obsDomain", fetch = FetchType.LAZY)
    private List<ObsCartographyNode> cartographyNodes = new ArrayList<>();
}

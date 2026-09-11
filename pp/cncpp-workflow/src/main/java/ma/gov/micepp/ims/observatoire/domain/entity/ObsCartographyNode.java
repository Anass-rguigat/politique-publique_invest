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
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(
        name = "obs_cartography_nodes",
        indexes = {
            @Index(name = "ix_obs_cartography_nodes_obs_domain_id", columnList = "obs_domain_id"),
            @Index(name = "ix_obs_cartography_nodes_parent_id", columnList = "parent_id")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsCartographyNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "obs_domain_id", nullable = false, insertable = false, updatable = false)
    private Integer obsDomainId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "obs_domain_id", nullable = false)
    private ObsDomain obsDomain;

    @Column(name = "parent_id", insertable = false, updatable = false)
    private Integer parentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private ObsCartographyNode parent;

    @OneToMany(mappedBy = "parent", fetch = FetchType.LAZY)
    private List<ObsCartographyNode> children = new ArrayList<>();

    @Column(name = "label", nullable = false, length = 512)
    private String label;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}

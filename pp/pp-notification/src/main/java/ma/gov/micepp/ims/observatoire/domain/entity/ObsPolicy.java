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
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.User;
import org.hibernate.annotations.Check;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(
        name = "obs_policies",
        indexes = {
            @Index(name = "ix_obs_policies_slug", columnList = "slug"),
            @Index(name = "ix_obs_policies_domain_id", columnList = "domain_id"),
            @Index(name = "ix_obs_policies_ministry_id", columnList = "ministry_id"),
            @Index(name = "ix_obs_policies_created_by_user_id", columnList = "created_by_user_id"),
            @Index(name = "ix_obs_policies_department_id", columnList = "department_id"),
            @Index(name = "ix_obs_policies_politique_publique_id", columnList = "politique_publique_id"),
            @Index(name = "ix_obs_policies_workflow_status", columnList = "workflow_status"),
            @Index(name = "ix_obs_policies_published_by_user_id", columnList = "published_by_user_id")
        })
@Check(constraints = "domain_id IS NOT NULL OR ministry_id IS NOT NULL")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "slug", nullable = false, unique = true, length = 128)
    private String slug;

    @Column(name = "title", nullable = false, length = 512)
    private String title;

    @Column(name = "domain_id", insertable = false, updatable = false)
    private Integer domainId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "domain_id")
    private ObsDomain domain;

    @Column(name = "ministry_id", insertable = false, updatable = false)
    private Integer ministryId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ministry_id")
    private ObsMinistry ministry;

    @Column(name = "sort_order_domain", nullable = false)
    private Integer sortOrderDomain = 0;

    @Column(name = "sort_order_ministry", nullable = false)
    private Integer sortOrderMinistry = 0;

    @Column(name = "display_profile", nullable = false, length = 32)
    private String displayProfile = "observatoire";

    @Column(name = "policy_context_plain", columnDefinition = "TEXT")
    private String policyContextPlain;

    @Column(name = "strategic_horizon", length = 32)
    private String strategicHorizon;

    @Column(name = "created_by_user_id", insertable = false, updatable = false)
    private Integer createdByUserId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_user_id")
    private User createdBy;

    @Column(name = "department_id", insertable = false, updatable = false)
    private Integer departmentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @Column(name = "politique_publique_id", insertable = false, updatable = false)
    private Integer politiquePubliqueId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "politique_publique_id")
    private PolitiquePublique politiquePublique;

    @Column(name = "workflow_status", nullable = false, length = 32)
    private String workflowStatus = "published";

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "published_by_user_id", insertable = false, updatable = false)
    private Integer publishedByUserId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "published_by_user_id")
    private User publishedBy;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToOne(mappedBy = "policy", fetch = FetchType.LAZY)
    private ObsPolicyIndicatorProfile indicatorProfile;

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyKpi> kpis = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyRichText> richTexts = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyAnalysisTile> analysisTiles = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyDocument> documents = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyChart> charts = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyRegionalValue> regionalValues = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyRegionLink> regionLinks = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyRegionSnapshot> regionSnapshots = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyIndicator> indicators = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyDomainLink> domainLinks = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyMinistryLink> ministryLinks = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyInterdependenceEntry> interdependenceEntries = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyStakeholderEntry> stakeholderEntries = new ArrayList<>();

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<ObsPolicyRiskEntry> riskEntries = new ArrayList<>();
}

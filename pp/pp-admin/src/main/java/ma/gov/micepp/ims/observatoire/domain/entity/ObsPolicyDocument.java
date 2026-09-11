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
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "obs_policy_documents",
        indexes = {
            @Index(name = "ix_obs_policy_documents_policy_id", columnList = "policy_id"),
            @Index(name = "ix_obs_policy_documents_source_type", columnList = "source_type")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPolicyDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "policy_id", nullable = false, insertable = false, updatable = false)
    private Integer policyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private ObsPolicy policy;

    @Column(name = "source_type", nullable = false, length = 16)
    private String sourceType = "link";

    @Column(name = "title", nullable = false, length = 255)
    private String title;

    @Column(name = "subtitle", length = 512)
    private String subtitle;

    @Column(name = "url", length = 1024)
    private String url;

    @Column(name = "file_path", length = 512)
    private String filePath;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "type_label", length = 64)
    private String typeLabel;

    @Column(name = "icon_key", nullable = false, length = 64)
    private String iconKey = "description";
}

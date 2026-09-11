package ma.gov.micepp.ims.observatoire.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(
        name = "obs_portal_news_items",
        indexes = {
            @Index(name = "ix_obs_portal_news_items_published_on", columnList = "published_on"),
            @Index(name = "ix_obs_portal_news_items_resource_type", columnList = "resource_type")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPortalNewsItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "title", nullable = false, length = 512)
    private String title;

    @Column(name = "published_on", nullable = false)
    private LocalDate publishedOn;

    @Column(name = "image_path", nullable = false, length = 512)
    private String imagePath;

    @Column(name = "image_file_name", length = 255)
    private String imageFileName;

    @Column(name = "resource_type", nullable = false, length = 16)
    private String resourceType = "link";

    @Column(name = "external_url", length = 1024)
    private String externalUrl;

    @Column(name = "document_path", length = 512)
    private String documentPath;

    @Column(name = "document_file_name", length = 255)
    private String documentFileName;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}

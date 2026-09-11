package ma.gov.micepp.ims.observatoire.domain.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import ma.gov.micepp.ims.common.persistence.JsonMapConverter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(
        name = "obs_portal_page_content",
        indexes = @Index(name = "ix_obs_portal_page_content_page_key", columnList = "page_key"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ObsPortalPageContent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "page_key", nullable = false, unique = true, length = 64)
    private String pageKey;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "content_json", nullable = false, columnDefinition = "LONGTEXT")
    private Map<String, Object> contentJson = new HashMap<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}

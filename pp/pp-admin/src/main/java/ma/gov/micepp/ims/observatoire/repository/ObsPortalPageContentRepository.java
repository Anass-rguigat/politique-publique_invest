package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPortalPageContent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPortalPageContentRepository extends JpaRepository<ObsPortalPageContent, Integer> {

    List<ObsPortalPageContent> findAllByOrderByPageKeyAsc();

    java.util.Optional<ObsPortalPageContent> findByPageKey(String pageKey);
}

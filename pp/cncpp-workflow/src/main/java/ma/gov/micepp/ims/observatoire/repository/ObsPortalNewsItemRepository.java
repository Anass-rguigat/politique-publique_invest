package ma.gov.micepp.ims.observatoire.repository;

import ma.gov.micepp.ims.observatoire.domain.entity.ObsPortalNewsItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPortalNewsItemRepository extends JpaRepository<ObsPortalNewsItem, Integer> {

    java.util.List<ObsPortalNewsItem> findAllByOrderByPublishedOnDesc();
}

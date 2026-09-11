package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.PageContent;
import ma.gov.invest.pfe.entity.PageContent.PageType;

public interface PageContentRepository extends JpaRepository<PageContent, String> {
    List<PageContent> findByPageTypeAndPublishedTrueOrderByTitleAsc(PageType pageType);

    List<PageContent> findByPageType(PageType pageType);

    Optional<PageContent> findFirstByPageTypeAndLinkUriAndPublishedTrue(PageType pageType, String linkUri);
}

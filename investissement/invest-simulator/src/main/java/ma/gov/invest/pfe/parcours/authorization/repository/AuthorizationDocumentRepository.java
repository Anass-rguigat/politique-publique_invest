package ma.gov.invest.pfe.parcours.authorization.repository;

import ma.gov.invest.pfe.parcours.authorization.entity.AuthorizationDocument;
import ma.gov.invest.pfe.parcours.authorization.entity.AuthorizationDocumentId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuthorizationDocumentRepository extends JpaRepository<AuthorizationDocument, AuthorizationDocumentId> {
    List<AuthorizationDocument> findByAuthorizationIdOrderBySortOrderAsc(Long authorizationId);

    void deleteByAuthorizationId(Long authorizationId);

    @Query("select (count(d) > 0) from AuthorizationDocument d where d.document.id = :documentId")
    boolean existsByDocumentId(@Param("documentId") Long documentId);
}

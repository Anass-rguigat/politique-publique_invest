package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyDocument;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyDocumentRepository extends JpaRepository<ObsPolicyDocument, Integer> {
    List<ObsPolicyDocument> findByPolicyIdOrderByIdAsc(Integer policyId);

    @org.springframework.data.jpa.repository.Query(
            "SELECT COUNT(d) FROM ObsPolicyDocument d JOIN d.policy p WHERE p.workflowStatus = 'published'")
    long countPublishedDocuments();
}

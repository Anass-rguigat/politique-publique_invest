package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyRichText;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsPolicyRichTextRepository extends JpaRepository<ObsPolicyRichText, Integer> {
    List<ObsPolicyRichText> findByPolicyId(Integer policyId);
}

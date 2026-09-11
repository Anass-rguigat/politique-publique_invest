package ma.gov.micepp.ims.observatoire.repository;

import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ObsDomainRepository
        extends JpaRepository<ObsDomain, Integer>, JpaSpecificationExecutor<ObsDomain> {
}

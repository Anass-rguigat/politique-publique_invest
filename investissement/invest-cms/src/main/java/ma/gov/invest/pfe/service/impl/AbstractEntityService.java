package ma.gov.invest.pfe.service.impl;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ma.gov.invest.pfe.entity.BaseEntity;
import ma.gov.invest.pfe.service.EntityService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

public abstract class AbstractEntityService<T extends BaseEntity> implements EntityService<T> {

    private final JpaRepository<T, String> repository;
    private final CacheVersionService cacheVersion;

    protected AbstractEntityService(JpaRepository<T, String> repository, CacheVersionService cacheVersion) {
        this.repository = repository;
        this.cacheVersion = cacheVersion;
    }

    protected JpaRepository<T, String> repository() {
        return repository;
    }

    protected CacheVersionService cacheVersion() {
        return cacheVersion;
    }

    @Override
    @Transactional(readOnly = true)
    public List<T> findAll() {
        return repository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public T findById(String id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Not found"));
    }

    @Override
    @Transactional
    public T save(T entity) {
        // Catalog fan-out POSTs the catalog response (id already set). Mark correctly so
        // Spring Data INSERTs missing rows and UPDATEs existing ones.
        if (entity.getId() != null && repository.existsById(entity.getId())) {
            entity.markNotNew();
        } else {
            entity.markNew();
        }
        T saved = repository.save(entity);
        cacheVersion.bump();
        return saved;
    }

    @Override
    @Transactional
    public void deleteById(String id) {
        T entity = findById(id);
        repository.delete(entity);
        cacheVersion.bump();
    }
}

package ma.gov.invest.pfe.service;

import java.util.List;

import ma.gov.invest.pfe.entity.BaseEntity;

public interface EntityService<T extends BaseEntity> {

    List<T> findAll();

    T findById(String id);

    T save(T entity);

    void deleteById(String id);
}

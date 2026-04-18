package PFE.project.ForestFire.repository;

import PFE.project.ForestFire.entities.FacteurEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FacteurRepo extends JpaRepository<FacteurEntity, Long> {
    FacteurEntity findByCode(String code);
}
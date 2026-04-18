package PFE.project.ForestFire.repository;

import PFE.project.ForestFire.entities.FacteurImportant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FacteurImportantRepo extends JpaRepository<FacteurImportant, Long> {
}
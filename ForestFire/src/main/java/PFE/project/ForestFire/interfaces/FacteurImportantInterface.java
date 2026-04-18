package PFE.project.ForestFire.interfaces;

import PFE.project.ForestFire.entities.FacteurImportant;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface FacteurImportantInterface {
    void enregistrerEtActualiserDataset(Long facteurId, MultipartFile file) throws Exception;
    List<FacteurImportant> getAllHistorique();
}
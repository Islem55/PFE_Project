package PFE.project.ForestFire.services;

import PFE.project.ForestFire.entities.FacteurEntity;
import PFE.project.ForestFire.repository.FacteurRepo;
import PFE.project.ForestFire.interfaces.FacteurInterface;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FacteurService implements FacteurInterface {

    private final FacteurRepo facteurRepo;

    @Override
    public FacteurEntity ajouterFacteur(FacteurEntity facteur) {
        return facteurRepo.save(facteur);
    }

    @Override
    public List<FacteurEntity> getAllFacteurs() {
        return facteurRepo.findAll();
    }

    @Override
    public FacteurEntity getFacteurById(Long id) {
        return facteurRepo.findById(id).orElseThrow(() -> new RuntimeException("Facteur non trouvé"));
    }



    @Override
    public FacteurEntity updateFacteur(Long id, FacteurEntity facteur) {
        FacteurEntity existing = getFacteurById(id);
        existing.setNom(facteur.getNom());
        existing.setCode(facteur.getCode());
        existing.setTypeFacteur(facteur.getTypeFacteur());
        return facteurRepo.save(existing);
    }

    // -------- DELETE FACTEUR --------
    @Override
    public void deleteFacteur(Long id) {

        try {
            FacteurEntity facteur = facteurRepo.findById(id)
                    .orElseThrow(() -> new RuntimeException("Facteur introuvable"));

            // 1. supprimer raster
            if (facteur.getLocalFilePath() != null) {
                Path path = Paths.get(facteur.getLocalFilePath());

                if (Files.exists(path)) {
                    Files.delete(path);
                    System.out.println("Raster supprimé");
                }
            }

            // 2. supprimer en base
            facteurRepo.deleteById(id);

            // 3. 🔥 REGENERER DATASET
            regenererDataset();

        } catch (Exception e) {
            throw new RuntimeException(e.getMessage());
        }
    }

    // -------- 🔥 ICI --------
    private void regenererDataset() {

        try {
            System.out.println("Recreation du dataset CSV...");

            ProcessBuilder pb = new ProcessBuilder(
                    "C:/Users/ASUS22/Desktop/pfe/ForeSight_IA/.venv/Scripts/python.exe",
                    "C:/Users/ASUS22/Desktop/pfe/ForeSight_IA/script.py"
            );

            pb.redirectErrorStream(true);

            Process process = pb.start();

            int exitCode = process.waitFor();

            if (exitCode == 0) {
                System.out.println("Dataset recréé avec succès");
            } else {
                System.out.println("Erreur lors de la génération du dataset");
            }

        } catch (Exception e) {
            System.out.println("Erreur lancement script Python");
            e.printStackTrace();
        }
    }




}
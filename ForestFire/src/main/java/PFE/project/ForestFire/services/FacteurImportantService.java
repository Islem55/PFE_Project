package PFE.project.ForestFire.services;

import PFE.project.ForestFire.entities.FacteurEntity;
import PFE.project.ForestFire.entities.FacteurImportant;
import PFE.project.ForestFire.repository.FacteurRepo;
import PFE.project.ForestFire.repository.FacteurImportantRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.*;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class FacteurImportantService {

    private final FacteurRepo facteurRepo;
    private final FacteurImportantRepo facteurImportantRepo;

    private final String BASE_PATH = "C:/Users/ASUS22/Desktop/pfe/ForeSight_IA/";
    private final String RASTER_DIR = BASE_PATH + "Data/rasters/";
    private final String PYTHON_EXE = BASE_PATH + ".venv/Scripts/python.exe";
    private final String SCRIPT_PY = BASE_PATH + "script.py";

    public void enregistrerEtActualiserDataset(Long facteurId, MultipartFile file) throws Exception {

        // 1️⃣ Sauvegarde du raster
        Files.createDirectories(Paths.get(RASTER_DIR));

        String fileName = file.getOriginalFilename();
        Path targetPath = Paths.get(RASTER_DIR).resolve(fileName);

        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        System.out.println("✅ Raster sauvegardé : " + targetPath);

        // DEBUG contenu dossier
        Files.list(Paths.get(RASTER_DIR)).forEach(p ->
                System.out.println("📂 Raster présent : " + p)
        );

        // 2️⃣ Update DB
        FacteurEntity facteur = facteurRepo.findById(facteurId)
                .orElseThrow(() -> new RuntimeException("Facteur non trouvé"));

        facteur.setLocalFilePath(targetPath.toString());
        facteurRepo.save(facteur);

        // 3️⃣ Log historique
        FacteurImportant fi = new FacteurImportant();
        fi.setFacteurEntity(facteur);
        facteurImportantRepo.save(fi);

        // 4️⃣ Lancer Python
        executerScriptPython();
    }

    public List<FacteurImportant> getAllHistorique() {
        return facteurImportantRepo.findAll();
    }

    private void executerScriptPython() throws Exception {

        System.out.println("🚀 Lancement script Python...");

        ProcessBuilder pb = new ProcessBuilder(PYTHON_EXE, SCRIPT_PY);

        // IMPORTANT : définir le bon dossier
        pb.directory(new File(BASE_PATH));

        Process process = pb.start();

        BufferedReader stdOut = new BufferedReader(new InputStreamReader(process.getInputStream()));
        BufferedReader stdErr = new BufferedReader(new InputStreamReader(process.getErrorStream()));

        String line;

        while ((line = stdOut.readLine()) != null) {
            System.out.println("🟢 PYTHON OUT : " + line);
        }

        while ((line = stdErr.readLine()) != null) {
            System.out.println("🔴 PYTHON ERROR : " + line);
        }

        int exitCode = process.waitFor();

        System.out.println("📌 Exit code = " + exitCode);

        if (exitCode != 0) {
            throw new RuntimeException("❌ Script Python échoué !");
        }
    }


}
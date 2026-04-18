package PFE.project.ForestFire.controller;

import PFE.project.ForestFire.services.FacteurImportantService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;

@RestController
@RequestMapping("/automation")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class FacteurImportantController {

    private final FacteurImportantService automationService;

    // --- UPLOAD ET MISE À JOUR AUTOMATIQUE DU CSV ---
    @PostMapping("/upload-raster/{id}")
    public ResponseEntity<Map<String, String>> handleUpload(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {

        try {
            automationService.enregistrerEtActualiserDataset(id, file);

            System.out.println("✅ Traitement terminé");

            return ResponseEntity.ok().body(Map.of(
                    "message", "Upload et traitement réussi"
            ));

        } catch (Exception e) {

            System.out.println("❌ ERREUR BACKEND");
            e.printStackTrace();

            return ResponseEntity.status(500).body(Map.of(
                    "error", e.getMessage()
            ));
        }
    }

    @GetMapping("/download-dataset")
    public ResponseEntity<Resource> download() {

        System.out.println("📥 Téléchargement demandé");

        try {
            Path path = Paths.get("C:/Users/ASUS22/Desktop/pfe/ForeSight_IA/Data/dataset/dataset.csv");

            System.out.println("📂 Chemin : " + path);

            Resource resource = new UrlResource(path.toUri());

            if (!resource.exists()) {
                System.out.println("❌ Fichier introuvable !");
                return ResponseEntity.notFound().build();
            }

            System.out.println("✅ Fichier trouvé");

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"dataset.csv\"")
                    .body(resource);

        } catch (Exception e) {
            System.out.println("❌ ERREUR DOWNLOAD");
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
    // --- TÉLÉCHARGER LE DATASET FINAL ---





}
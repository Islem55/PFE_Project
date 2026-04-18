package PFE.project.ForestFire.controller;

import PFE.project.ForestFire.entities.FacteurEntity;
import PFE.project.ForestFire.interfaces.FacteurInterface;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.io.FileInputStream;
import java.util.List;

@RestController
@RequestMapping("/facteurs")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class FacteurController {

    private final FacteurInterface facteurInterface;

    // --- AJOUTER UN FACTEUR ---
    @PostMapping("/Ajouter")
    public ResponseEntity<FacteurEntity> add(@RequestBody FacteurEntity facteur) {
        return ResponseEntity.ok(facteurInterface.ajouterFacteur(facteur));
    }

    // --- MODIFIER UN FACTEUR ---
    @PutMapping("/Modifier/{id}")
    public ResponseEntity<FacteurEntity> update(@PathVariable Long id, @RequestBody FacteurEntity facteur) {
        try {
            return ResponseEntity.ok(facteurInterface.updateFacteur(id, facteur));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    // --- AFFICHER TOUT ---
    @GetMapping("/AfficherTout")
    public ResponseEntity<List<FacteurEntity>> getAll() {
        return ResponseEntity.ok(facteurInterface.getAllFacteurs());
    }

    // --- SUPPRIMER ---
    @DeleteMapping("/Supprimer/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            facteurInterface.deleteFacteur(id);

            return ResponseEntity.ok().body("Facteur supprimé + dataset mis à jour");

        } catch (Exception e) {
            return ResponseEntity.status(500).body(e.getMessage());
        }
    }
    @GetMapping("/export-csv")
    public ResponseEntity<Resource> exportCSV() {
        try {
            File file = new File("dataset.csv");

            if (!file.exists()) {
                return ResponseEntity
                        .status(404)
                        .body(null);
            }

            InputStreamResource resource = new InputStreamResource(new FileInputStream(file));

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=dataset.csv")
                    .contentType(MediaType.parseMediaType("text/csv"))
                    .contentLength(file.length())
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }



}
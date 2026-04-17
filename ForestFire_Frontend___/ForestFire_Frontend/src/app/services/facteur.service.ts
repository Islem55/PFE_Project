import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type TypeFacteur = 'TOPOGRAPHIQUE' | 'BIOCLIMATIQUE' | 'PROXIMITE';

// L'entité telle qu'elle est définie dans ton backend
export interface FacteurEntity {
  id?: number;
  code: string;
  nom: string;
  typeFacteur: TypeFacteur;
  localFilePath?: string; // Correspond au champ Java
}

@Injectable({ providedIn: 'root' })
export class FacteurService {

  // Deux bases d'URL correspondant à tes deux @RequestMapping backend
  private apiFacteurs = 'http://localhost:8082/facteurs';
  private apiAutomation = 'http://localhost:8082/automation';

  constructor(private http: HttpClient) {}

  // ── CRUD FacteurEntity (FacteurController) ───────────────────

  getAll(): Observable<FacteurEntity[]> {
    return this.http.get<FacteurEntity[]>(`${this.apiFacteurs}/AfficherTout`);
  }

  getById(id: number): Observable<FacteurEntity> {
    // Note: Si tu n'as pas encore créé l'endpoint /Afficher/{id} dans le controller, 
    // tu devras utiliser getAll et filtrer ou l'ajouter au backend.
    return this.http.get<FacteurEntity>(`${this.apiFacteurs}/Afficher/${id}`);
  }

  ajouter(facteur: FacteurEntity): Observable<FacteurEntity> {
    return this.http.post<FacteurEntity>(`${this.apiFacteurs}/Ajouter`, facteur);
  }

  modifier(id: number, facteur: FacteurEntity): Observable<FacteurEntity> {
    return this.http.put<FacteurEntity>(`${this.apiFacteurs}/Modifier/${id}`, facteur);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiFacteurs}/Supprimer/${id}`);
  }

  // ── Automatisation & Raster (FacteurImportantController) ──────

  /**
   * Upload un fichier GeoTIFF, l'enregistre et lance le script Python.
   * @param facteurId ID du facteur associé
   * @param file Fichier .tif
   */
  uploadRaster(facteurId: number, file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);
    
    // Correspond à @PostMapping("/upload-raster/{facteurId}")
    return this.http.post(`${this.apiAutomation}/upload-raster/${facteurId}`, formData, {
      responseType: 'text' // Le backend renvoie un String simple
    });
  }

  /**
   * Permet de télécharger le dataset.csv généré par Python
   */
  downloadDataset(): Observable<Blob> {
    return this.http.get(`${this.apiAutomation}/download-dataset`, {
      responseType: 'blob'
    });
  }
}
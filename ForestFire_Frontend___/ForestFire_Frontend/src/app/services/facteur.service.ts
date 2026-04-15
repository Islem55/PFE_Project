import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type TypeFacteur = 'TOPOGRAPHIQUE' | 'BIOCLIMATIQUE' | 'PROXIMITE';

export interface FacteurEntity {
  id:          number;
  code:        string;
  nom:         string;
  typeFacteur: TypeFacteur;
  unite:       string;
  date:        string;
}

export interface FacteurDTO {
  id:                number;
  code:              string;
  nom:               string;
  typeFacteur:       TypeFacteur;
  unite:             string;
  date:              string;
  facteurImportantId?: number;
  valeur?:           number;
  dateExtraction?:   string;
  nomZone?:          string;
  zoneId?:           number;
}

export interface RasterUploadResponse {
  facteurImportantId: number;
  nomFacteur:         string;
  codeFacteur:        string;
  nomZone:            string;
  valeurExtraite:     number;
  nomFichier:         string;
}

@Injectable({ providedIn: 'root' })
export class FacteurService {

  private base = 'http://localhost:8082/facteurs';

  constructor(private http: HttpClient) {}

  // ── CRUD FacteurEntity ──────────────────────────────────────

  getAll(): Observable<FacteurEntity[]> {
    return this.http.get<FacteurEntity[]>(`${this.base}/AfficherTout/all`);
  }

  /** Retourne tous les facteurs avec leur dernière valeur extraite */
  getAllAvecValeurs(): Observable<FacteurDTO[]> {
    return this.http.get<FacteurDTO[]>(`${this.base}/AfficherAvecValeurs`);
  }

  getById(id: number): Observable<FacteurEntity> {
    return this.http.get<FacteurEntity>(`${this.base}/Afficher/${id}`);
  }

  getByType(type: TypeFacteur): Observable<FacteurEntity[]> {
    return this.http.get<FacteurEntity[]>(`${this.base}/filter/type/${type}`);
  }

  ajouter(facteur: Partial<FacteurEntity>): Observable<FacteurEntity> {
    return this.http.post<FacteurEntity>(`${this.base}/Ajouter`, facteur);
  }

  modifier(id: number, facteur: Partial<FacteurEntity>): Observable<FacteurEntity> {
    return this.http.put<FacteurEntity>(`${this.base}/Modifier/${id}`, facteur);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/Supprimer/${id}`);
  }

  // ── Upload raster ───────────────────────────────────────────

  /**
   * Upload un fichier GeoTIFF et extrait la valeur moyenne automatiquement.
   * @param facteurId  ID du facteur
   * @param zoneId     ID de la zone forestière
   * @param file       Fichier .tif
   */
  uploadRaster(
    facteurId: number,
    zoneId:    number,
    file:      File
  ): Observable<RasterUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<RasterUploadResponse>(
      `${this.base}/${facteurId}/upload-raster?zoneId=${zoneId}`,
      formData
    );
  }
}
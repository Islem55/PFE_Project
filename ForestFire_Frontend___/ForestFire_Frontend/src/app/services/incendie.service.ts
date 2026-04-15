import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IncendieDeclarationDTO, IncendieGeoJSONDTO } from '../model/incendie.model';

@Injectable({ providedIn: 'root' })
export class IncendieService {

  private BASE = 'http://localhost:8082/incendies';

  constructor(private http: HttpClient) {}

  // ── Déclaration ───────────────────────────────
  declarerIncendie(dto: IncendieDeclarationDTO): Observable<IncendieGeoJSONDTO> {
    return this.http.post<IncendieGeoJSONDTO>(`${this.BASE}/declarer`, dto);
  }

  // ── Tous les incendies ───────────────────────
  getAll(): Observable<IncendieGeoJSONDTO[]> {
    return this.http.get<IncendieGeoJSONDTO[]>(`${this.BASE}/tous`);
  }

  // ── Historique (trié par date) ───────────────
  getHistorique(): Observable<IncendieGeoJSONDTO[]> {
    return this.http.get<IncendieGeoJSONDTO[]>(`${this.BASE}/historique`);
  }

  // ── Filtres ──────────────────────────────────
  getByGouvernorat(admlvl1: string): Observable<IncendieGeoJSONDTO[]> {
    return this.http.get<IncendieGeoJSONDTO[]>(
      `${this.BASE}/filtre/gouvernorat/${admlvl1}`
    );
  }

  getByDelegation(admlvl2: string): Observable<IncendieGeoJSONDTO[]> {
    return this.http.get<IncendieGeoJSONDTO[]>(
      `${this.BASE}/filtre/delegation/${admlvl2}`
    );
  }

  getBySurface(minArea: number): Observable<IncendieGeoJSONDTO[]> {
    return this.http.get<IncendieGeoJSONDTO[]>(
      `${this.BASE}/filtre/surface/${minArea}`
    );
  }

  getByDate(start: string, end: string): Observable<IncendieGeoJSONDTO[]> {
    return this.http.get<IncendieGeoJSONDTO[]>(
      `${this.BASE}/filtre/date?start=${start}&end=${end}`
    );
  }

  // ── Reverse geocoding ────────────────────────
  getGouvernorat(lat: number, lng: number): Observable<string> {
    return this.http.get(`${this.BASE}/gouvernorat?lat=${lat}&lng=${lng}`, {
      responseType: 'text'
    });
  }
}
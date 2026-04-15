import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ZoneGroupe {
  id:                number;
  ids:               number[];
  nomZone:           string;
  nomGov:            string;
  nomSecteur:        string;
  couleur:           string;
  typeZone:          string;
  delegations:       string[];
  nombreDelegations: number;
}

@Injectable({ providedIn: 'root' })
export class ZoneService {

  private apiUrl     = 'http://localhost:8082/zones';
  private secteurApi = 'http://localhost:8082/secteurs';

  constructor(private http: HttpClient) {}

  getAllZonesGroupes(): Observable<ZoneGroupe[]> {
    return this.http.get<ZoneGroupe[]>(`${this.apiUrl}/AfficherZonesGroupes`);
  }

  ajouterZone(payload: {
    nomZone:     string;
    nomSecteur:  string;
    nomGov:      string;
    delegations: string[];
    couleur:     string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/AjouterZone`, payload);
  }

  modifierZone(ancienNom: string, payload: {
    nomZone:     string;
    nomSecteur:  string;
    nomGov:      string;
    delegations: string[];
    couleur:     string;
  }): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/ModifierZone/${encodeURIComponent(ancienNom)}`, payload);
  }

  supprimerZone(nomZone: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/SupprimerZone/${encodeURIComponent(nomZone)}`,
      { responseType: 'text' });
  }

  getDelegationsUtilisees(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/delegationsUtilisees`);
  }

  getDelegationsUtiliseesExcluant(nomZone: string): Observable<string[]> {
    return this.http.get<string[]>(
      `${this.apiUrl}/delegationsUtilisees/${encodeURIComponent(nomZone)}`);
  }

getSecteursGroupes(): Observable<any[]> {
  return this.http.get<any[]>(`${this.secteurApi}/AfficherSecteursGroupes`);
}
getDelegationsByGov(nomGov: string): Observable<string[]> {
  return this.http.get<string[]>(
    `${this.secteurApi}/delegationsParGov/${encodeURIComponent(nomGov)}`
  );
}
}
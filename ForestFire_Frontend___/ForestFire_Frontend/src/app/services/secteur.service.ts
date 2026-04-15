import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface SecteurGroupe {
  nomSecteur:         string;
  id:                 number;
  ids:                number[];
  description:        string;
  gouvernorats:       string[];
  delegations:        string[];   // ✅ délégations
  nombreGouvernorats: number;
  nombreDelegations:  number;     // ✅ nombre délégations
  couleur:            string;
}

@Injectable({ providedIn: 'root' })
export class SecteurService {

  private baseUrl       = 'http://localhost:8082/secteurs';
  private delegationUrl = 'http://localhost:8082/delegation';

  constructor(private http: HttpClient) {}

  getGouvernorats(): Observable<string[]> {
    return this.http.get<string[]>(`${this.delegationUrl}/gouvernorats`);
  }

  // ✅ Liste des délégations
  getDelegations(): Observable<string[]> {
    return this.http.get<string[]>(`${this.delegationUrl}/delegations`);
  }

  getAllDelegationsGeoJSON(): Observable<any[]> {
    return this.http.get<any[]>(`${this.delegationUrl}/geojson`);
  }

  getAllSecteursGroupes(): Observable<SecteurGroupe[]> {
    return this.http.get<SecteurGroupe[]>(
      `${this.baseUrl}/AfficherSecteursGroupes`
    );
  }

  ajouterSecteur(secteur: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/AjouterSecteur`, secteur);
  }

  

  supprimerSecteurComplet(nomSecteur: string): Observable<any> {
    return this.http.delete<any>(
      `${this.baseUrl}/SupprimerTout/${encodeURIComponent(nomSecteur)}`
    );
  }

  // ✅ Délégations déjà utilisées
  getDelegationsUtilisees(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/delegationsUtilisees`);
  }

  // ✅ Délégations utilisées par d'autres secteurs
  getDelegationsUtiliseesExclure(nomSecteur: string): Observable<string[]> {
    return this.http.get<string[]>(
      `${this.baseUrl}/delegationsUtilisees/${encodeURIComponent(nomSecteur)}`
    );
  }

  modifierCouleur(nomSecteur: string, couleur: string): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/ModifierCouleur/${encodeURIComponent(nomSecteur)}`,
      { couleur }
    );
  }



modifierSecteurComplet(ancienNom: string, payload: {
  nomSecteur: string;
  gouvernorats: string[];
  description: string;
  couleur: string;
}): Observable<any> {
  return this.http.put(
    `${this.baseUrl}/ModifierSecteur/${encodeURIComponent(ancienNom)}`,
    payload
  );
}
}
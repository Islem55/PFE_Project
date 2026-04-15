import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Affectation, User, Secteur } from '../model/affectation.model';

@Injectable({ providedIn: 'root' })
export class AffectationService {

  private apiUrl  = 'http://localhost:8082/affectations';
  private userUrl = 'http://localhost:8082/user';
  private secteurUrl = 'http://localhost:8082/secteurs';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Affectation[]> {
    return this.http.get<Affectation[]>(`${this.apiUrl}/toutes`);
  }

  save(affectation: Affectation): Observable<Affectation> {
    return this.http.post<Affectation>(`${this.apiUrl}/ajouter`, affectation);
  }

  update(id: number, affectation: Affectation): Observable<Affectation> {
    return this.http.put<Affectation>(`${this.apiUrl}/modifier/${id}`, affectation);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/supprimer/${id}`);
  }

  getForestiers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.userUrl}/par-role/FORESTIER`);
  }

  //  Récupérer tous les secteurs
  getSecteurs(): Observable<Secteur[]> {
    return this.http.get<Secteur[]>(`${this.secteurUrl}/AfficherSecteursGroupes`);
  }
}
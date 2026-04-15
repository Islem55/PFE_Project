import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from '../model/user.model';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
@Injectable({
  providedIn: 'root'
})
export class UsersService {

  constructor(private http:HttpClient , private authService:AuthService) { }

  private baseUrl:string = 'http://localhost:8082/user';
  createUser(user:User):Observable<User>{
  return this.http.post<User>(`${this.baseUrl}/ajouter_Role`, user, this.authService.createAuthorization());
}
  getAllUser():Observable<User[]>{
    return this.http.get<User[]>(`${this.baseUrl}/tout`);
  }
  deleteUser(id:number):Observable<void>{
    return this.http.delete<void>(`${this.baseUrl}/supprimer/${id}`, this.authService.createAuthorization());

  }
  getUserById(id:number):Observable<User>{
    return this.http.get<User>(`${this.baseUrl}/id_utilisateur/${id}`, this.authService.createAuthorization());
      
  }
  // ✅ Modification — n'envoie motDePasse que s'il est rempli
  updateUser(id: number, user: User): Observable<User> {
    const payload: any = {
      nom:       user.nom,
      prenom:    user.prenom,
      email:     user.email,
      adresse:   user.adresse   ?? null,
      telephone: user.telephone ?? null,
      role:      user.role      ?? null,
    };
    // Si motDePasse vide → ne pas l'envoyer (le backend garde l'ancien)
    if (user.motDePasse && user.motDePasse.trim().length >= 6) {
      payload.motDePasse = user.motDePasse;
    }
    return this.http.put<User>(`${this.baseUrl}/modifier/${id}`, payload, this.authService.createAuthorization());
  }
addUserWithRole(user: User, roleName: string): Observable<User> {
  const payload = {
    user: {
      nom:         user.nom,
      prenom:      user.prenom,
      email:       user.email,
      motDePasse:  user.motDePasse,   // ← champ critique
      adresse:     user.adresse  ?? null,
      telephone:   user.telephone ?? null,
    },
    role: { roleName }
  };
  return this.http.post<User>(`${this.baseUrl}/ajouter_avec_role`, payload, this.authService.createAuthorization());
}


 getForestiers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.baseUrl}/par-role/FORESTIER`);
  }
  
}
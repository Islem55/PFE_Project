import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs'; // Ajout de l'import manquant pour Observable

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private jwtHelper: JwtHelperService = new JwtHelperService();
  private baseUrl = 'http://localhost:8082/auth/login';

  constructor(private http: HttpClient) { }

  login(authRequest: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}`, authRequest);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

// 1. Décoder le token pour obtenir les infos (nom, rôle, id)
  getUserInfo(): any {
    const token = this.getToken();
    if (token) {
      return this.jwtHelper.decodeToken(token);
    }
    return null;
  }

  // 2. Récupérer l'ID spécifique (souvent nommé 'sub' ou 'id' dans le JWT)
  getUserId(): number | null {
    const decoded = this.getUserInfo();
    // Vérifie dans ta console le nom exact du champ (ex: decoded.id ou decoded.userId)
  return decoded ? decoded.user.id : null;  
  }

  // 3. Vérifier si l'utilisateur est authentifié
  isLoggedIn(): boolean {
    const token = this.getToken();
    return token ? !this.jwtHelper.isTokenExpired(token) : false;
  }

  // 4. Déconnexion
  logout() {
    localStorage.removeItem('token');
  }



  decodeToken(): any {
    const token = this.getToken();
    return this.jwtHelper.decodeToken(token!);
  }

  createAuthorization() {
    const  token = this.getToken();
    return{
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    }
   }
}
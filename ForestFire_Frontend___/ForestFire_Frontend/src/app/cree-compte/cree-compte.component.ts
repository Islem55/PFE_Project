import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-cree-compte',
  templateUrl: './cree-compte.component.html',
  styleUrls: ['./cree-compte.component.css']
})
export class CreeCompteComponent {

  user = {
    nom: '',
    prenom: '',
    email: '',
    motDePasse: ''
  };

  constructor(private http: HttpClient) {}

  register() {
    this.http.post('http://localhost:8082/user/ajouter', this.user)
      .subscribe({
        next: (res) => {
          console.log("✅ Inscription réussie", res);
          alert("Compte créé avec succès !");
        },
        error: (err) => {
          console.error("❌ Erreur", err);
          alert("Erreur lors de l'inscription");
        }
      });
  }
}
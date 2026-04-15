import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-gestion-secteurs',
  templateUrl: './gestion-secteurs.component.html',
  styleUrls: ['./gestion-secteurs.component.css']
})
export class GestionSecteursComponent implements OnInit {

  showModal = false;
  isEdit = false;

  affectations: any[] = [];
  secteursSansGestionnaire: any[] = [];
  gestionnaires: any[] = [];

  selectedSecteurId: number | null = null;
  selectedGestionnaireId: number | null = null;
  affectationEnCours: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.getAffectations();
    this.getSecteursSansGestionnaire();
    this.getGestionnaires();
  }

  // 🔹 Ouvrir modal ajout
  openAdd() {
    this.resetForm();
    this.isEdit = false;
    this.showModal = true;
    this.getSecteursSansGestionnaire();
  }

  // 🔹 Ouvrir modal modification
  openEdit(affectation: any) {
    this.resetForm();
    this.isEdit = true;
    this.affectationEnCours = affectation;

    // ✅ Forcer la conversion en number pour éviter le bug de comparaison
    this.selectedSecteurId = Number(affectation.secteurId);
    this.selectedGestionnaireId = Number(affectation.gestionnaireId);

    this.showModal = true;
  }

  // 🔹 Charger toutes les affectations
  getAffectations() {
    this.http.get<any[]>("http://localhost:8082/secteurs/affectations")
      .subscribe({
        next: (data) => this.affectations = data,
        error: () => alert("Erreur lors du chargement des affectations !")
      });
  }

  // 🔹 Charger secteurs sans gestionnaire
  getSecteursSansGestionnaire() {
    this.http.get<any[]>("http://localhost:8082/secteurs/AfficherSecteursGroupes")
      .subscribe({
        next: (data) => this.secteursSansGestionnaire = data,
        error: () => alert("Erreur lors du chargement des secteurs !")
      });
  }

  // 🔹 Charger gestionnaires
  getGestionnaires() {
    this.http.get<any[]>("http://localhost:8082/user/par-role/GESTIONNAIRE")
      .subscribe({
        next: (data) => this.gestionnaires = data,
        error: () => alert("Erreur lors du chargement des gestionnaires !")
      });
  }

  // 🔹 Ajouter ou Modifier affectation
  save() {
    if (!this.selectedSecteurId || !this.selectedGestionnaireId) {
      alert("Veuillez choisir un secteur et un gestionnaire !");
      return;
    }

    this.http.put(
      `http://localhost:8082/secteurs/affecterGestionnaire/${this.selectedSecteurId}/${this.selectedGestionnaireId}`,
      {}
    ).subscribe({
      next: () => {
        alert(this.isEdit ? "Affectation modifiée ✅" : "Gestionnaire affecté ✅");
        this.closeModal();
        this.getAffectations();
        this.getSecteursSansGestionnaire();
      },
    
    });
  }

  // 🔹 Supprimer affectation (désaffecter sans supprimer le secteur)
  deleteAffectation(secteurId: number) {
    if (!confirm("Voulez-vous supprimer cette affectation ?")) return;

    this.http.put(
      `http://localhost:8082/secteurs/desaffecterGestionnaire/${secteurId}`,
      {}
    ).subscribe({
      next: () => {
        alert("Affectation supprimée ✅");
        this.getAffectations();
        this.getSecteursSansGestionnaire();
      },
      
    });
  }

  // 🔹 Reset formulaire
  resetForm() {
    this.selectedSecteurId = null;
    this.selectedGestionnaireId = null;
    this.affectationEnCours = null;
  }

  // 🔹 Fermer modal
  closeModal() {
    this.showModal = false;
    this.resetForm();
  }
}
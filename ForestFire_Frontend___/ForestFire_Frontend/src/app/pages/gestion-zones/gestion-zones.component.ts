import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-gestion-zones',
  templateUrl: './gestion-zones.component.html',
  styleUrls: ['./gestion-zones.component.css']
})
export class GestionZonesComponent implements OnInit {

  showModal = false;
  isEdit = false;
nomSecteur: string = '';
  affectations: any[] = [];
  zonesGroupees: any[] = [];
  gouvernorats: any[] = [];
  forestiers: any[] = [];
  zones: any[] = [];
selectedZoneId: number | null = null;
zonesDejaAffectees: number[] = [];
  selectedDelegationId: number | null = null;
  selectedForestierIds: number[] = [];
  selectedForestierIdEdit: number | null = null;
  gestionnaireId: number | null = null;
  affectationEnCours: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.getGestionnaireId();
  }getZones() {
  console.log("Secteur envoyé 👉", this.nomSecteur); // ✅ ICI

  this.http.get<any[]>(
    `http://localhost:8082/zones/par-secteur/${this.nomSecteur}`
  ).subscribe({
    next: (data) => {
      console.log("Zones reçues 👉", data); // ✅ utile aussi
      this.zones = data;
    },
    error: (err) => console.log("Erreur zones :", err)
  });
}


getGestionnaireId() {
  const token = localStorage.getItem('token');
  if (!token) return;

  const email = JSON.parse(atob(token.split('.')[1])).sub;

  this.http.get<any>(`http://localhost:8082/user/par-email/${email}`)
    .subscribe({
      next: (user) => {

        console.log("USER 👉", user); // 👈 important

        this.gestionnaireId = user.id;
  // 🔥 appeler API secteurs
        this.http.get<any[]>(
          `http://localhost:8082/secteurs/gestionnaire/${this.gestionnaireId}/secteurs`
        ).subscribe(secteurs => {

          if (!secteurs || secteurs.length === 0) {
            console.error("⚠️ Aucun secteur !");
            return;
          }

          this.nomSecteur = secteurs[0].nomSecteur;

          console.log("Secteur récupéré 👉", this.nomSecteur);

          this.getZones();
          this.getAffectations();
          this.getForestiers();
        });
        // ✅ correction ici
if (!user.secteurs || user.secteurs.length === 0) {
  console.error("⚠️ Aucun secteur trouvé !");
  return;
}

this.nomSecteur = user.secteurs[0].nomSecteur;
        console.log("Secteur récupéré 👉", this.nomSecteur);

        this.getZones();
        this.getAffectations();
        this.getForestiers();
      }
    });
}

  getAffectations() {
    this.http.get<any[]>(
      `http://localhost:8082/affectations-forestier/mes-affectations/${this.gestionnaireId}`
    ).subscribe({
      next: (data) => {
        this.affectations = data;
        this.grouperParZone();
        this.zonesDejaAffectees = this.affectations.map(a => a.zoneId);
      },
      error: (err) => console.log("Erreur affectations :", err)
    });
  }
grouperParZone() {
    const map = new Map<number, any>();
    this.affectations.forEach(a => {
      if (!map.has(a.zoneId)) {
        map.set(a.zoneId, {
          zoneId: a.zoneId,
          nomZone: a.nomZone,
          nomGov: a.nomGov,  // ✅ ajoute le gouvernorat
          forestiers: []
        });
      }
      map.get(a.zoneId).forestiers.push({
        affectationId: a.affectationId,
        forestierId: a.forestierId,
        nom: a.forestierNom,
        prenom: a.forestierPrenom
      });
    });
    this.zonesGroupees = Array.from(map.values());
}

openEdit(zone: any) {
    this.resetForm();
    this.isEdit = true;
    this.affectationEnCours = zone.forestiers[0];
  this.selectedZoneId = zone.zoneId; // ✅ IMPORTANT
    this.selectedForestierIdEdit = zone.forestiers[0].forestierId;
    this.showModal = true;
}

  // ✅ Charger uniquement les gouvernorats du gestionnaire
  getGouvernorats() {
    const token = localStorage.getItem('token');
    const headers = { 'Authorization': `Bearer ${token}` };
    this.http.get<any[]>(
      `http://localhost:8082/secteurs/AfficherSecteurssGroupes`,
      { headers }
    ).subscribe({
      next: (data) => {
        this.gouvernorats = data[0]?.gouvernorats ?? [];
        console.log("Gouvernorats :", this.gouvernorats);
      },
      error: (err) => console.log("Erreur gouvernorats :", err)
    });
  }

  getForestiers() {
    this.http.get<any[]>(
      "http://localhost:8082/user/par-role/FORESTIER"
    ).subscribe({
      next: (data) => this.forestiers = data,
      error: () => alert("Erreur chargement forestiers !")
    });
  }

  openAdd() {
    this.resetForm();
    this.isEdit = false;
    this.showModal = true;
  }

/**save() {
    if (!this.selectedDelegationId) {
      alert("Veuillez choisir un gouvernorat !");
      return;
    }
    const forestierIds = Array.isArray(this.selectedForestierIds)
      ? this.selectedForestierIds
      : [this.selectedForestierIds];
    if (forestierIds.length === 0) {
      alert("Veuillez choisir au moins un forestier !");
      return;
    }
    const requetes = forestierIds.map((forestierId: number) =>
      this.http.post(
        `http://localhost:8082/affectations-forestier/affecter/${this.selectedDelegationId}/${forestierId}/${this.gestionnaireId}`,
        {}
      ).toPromise()
    );
    Promise.all(requetes).then(() => {
      alert("Forestiers affectés ✅");
      this.closeModal();
      this.getAffectations();
    }).catch(err => {
      alert(err?.error || "Erreur lors de l'affectation !");
    });
}**/
save() {
  if (!this.selectedZoneId) {
    alert("Veuillez choisir une zone !");
    return;
  }

  if (this.selectedForestierIds.length === 0) {
    alert("Veuillez choisir au moins un forestier !");
    return;
  }

  const requetes = this.selectedForestierIds.map((forestierId: number) =>
    this.http.post(
      `http://localhost:8082/affectations-forestier/affecter/${this.selectedZoneId}/${forestierId}/${this.gestionnaireId}`,
      {}
    ).toPromise()
  );

 Promise.all(requetes)
  .then(() => {
    alert("Affectation réussie ✅");
    this.closeModal();
    this.getAffectations();
  })
  .catch(err => {
    alert("Erreur lors de l'affectation !");
    console.error(err);
  });
}



/** 
saveEdit() {
    if (!this.selectedDelegationId || !this.affectationEnCours) return;
    if (!this.selectedForestierIdEdit) {
      alert("Veuillez choisir un forestier !");
      return;
    }
    this.http.put(
      // ✅ ajoute gestionnaireId à la fin
      `http://localhost:8082/affectations-forestier/modifier/${this.affectationEnCours.affectationId}/${this.selectedDelegationId}/${this.selectedForestierIdEdit}/${this.gestionnaireId}`,
      {}
    ).subscribe({
      next: () => {
        alert("Affectation modifiée ✅");
        this.closeModal();
        this.getAffectations();
      },
      error: (err) => alert(err?.error || "Erreur modification !")
    });
}**/
saveEdit() {
  if (!this.selectedZoneId || !this.affectationEnCours || !this.selectedForestierIdEdit) {
  alert("Veuillez remplir tous les champs !");
  return;
}

  this.http.put(
    `http://localhost:8082/affectations-forestier/modifier/${this.affectationEnCours.affectationId}/${this.selectedZoneId}/${this.selectedForestierIdEdit}/${this.gestionnaireId}`,
    {}
  ).subscribe({
    next: () => {
      alert("Modification réussie ✅");
      this.closeModal();
      this.getAffectations();
    }
  });
}
  deleteAffectation(affectationId: number) {
    if (!confirm("Supprimer cette affectation ?")) return;
    this.http.delete(
      `http://localhost:8082/affectations-forestier/supprimer/${affectationId}`
    ).subscribe({
      next: () => this.getAffectations(),
      error: () => this.getAffectations()
    });
  }

  resetForm() {
    //this.selectedDelegationId = null;
      this.selectedZoneId = null;

    this.selectedForestierIds = [];
    this.selectedForestierIdEdit = null;
    this.affectationEnCours = null;
  }

  closeModal() {
    this.showModal = false;
    this.resetForm();
  }
}
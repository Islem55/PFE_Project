import { Component, OnInit } from '@angular/core';
import { AffectationService } from 'src/app/services/affectation.service';
import { Affectation, Secteur, User } from 'src/app/model/affectation.model';

@Component({
  selector: 'app-affectation',
  templateUrl: './affectation.component.html',
  styleUrls: ['./affectation.component.css']
})
export class AffectationComponent implements OnInit {

  isModalOpen = false;
  isEditMode = false;
  selectedId: number | null = null;

  affectations: Affectation[] = [];
  forestiers: User[] = []; // ✅ changer users → forestiers
  secteurs: Secteur[] = [];

  form: Affectation = this.emptyForm();

  constructor(private service: AffectationService) {}

  ngOnInit(): void {
    this.loadAffectations();

    // ✅ Charger forestiers
    this.service.getForestiers().subscribe({
      next: (data) => this.forestiers = data,
      error: (err) => console.error('Erreur chargement forestiers', err)
    });

    // ✅ Charger secteurs
    this.service.getSecteurs().subscribe({
      next: (data) => this.secteurs = data,
      error: (err) => console.error('Erreur chargement secteurs', err)
    });
  }

  // ✅ CORRECTION ICI
  emptyForm(): Affectation {
    return {
      forestier: { 
        id: 0, 
        nom: '', 
        prenom: '', 
        email: '', 
        role: { idRole: 0, roleName: '' } 
      },
      secteur: { id: 0, nomSecteur: '' },
      action: '',
      date: ''
    };
  }

  loadAffectations(): void {
    this.service.getAll().subscribe({
      next: (data) => this.affectations = data || [],
      error: (err) => console.error('Erreur chargement affectations', err)
    });
  }

  openModal(): void {
    this.isEditMode = false;
    this.selectedId = null;
    this.form = this.emptyForm();
    this.isModalOpen = true;
  }

  openEditModal(a: Affectation): void {
    this.isEditMode = true;
    this.selectedId = a.id ?? null;

    // copie sécurisée
    this.form = JSON.parse(JSON.stringify(a));

    // ✅ sécuriser forestier
    if (a.forestier) {
const foundForestier = this.forestiers.find(f => f.id === a.forestier!.id);
      if (foundForestier) this.form.forestier = foundForestier;
    }

    // ✅ sécuriser secteur
    if (a.secteur) {
      const foundSecteur = this.secteurs.find(s => s.id === a.secteur!.id);
      if (foundSecteur) this.form.secteur = foundSecteur;
    }

    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  submitForm(): void {
    if (this.isEditMode && this.selectedId !== null) {
      this.service.update(this.selectedId, this.form).subscribe({
        next: () => {
          this.loadAffectations();
          this.closeModal();
        },
        error: (err) => console.error('Erreur update', err)
      });
    } else {
      this.service.save(this.form).subscribe({
        next: () => {
          this.loadAffectations();
          this.closeModal();
        },
        error: (err) => console.error('Erreur save', err)
      });
    }
  }

  deleteAffectation(id: number | undefined): void {
    if (!id || !confirm('Confirmer la suppression ?')) return;

    this.service.delete(id).subscribe({
      next: () => this.loadAffectations(),
      error: (err) => console.error('Erreur suppression', err)
    });
  }
getActionLabel(value: string): string {
  const actions: { [key: string]: string } = {
    'surveiller':  '👀 Surveiller cette zone',
    'verifier':    '🔥 Vérifier la présence d\'un incendie',
    'patrouiller': '🚶‍♂️ Effectuer une patrouille',
    'fumee':       '🌫️ Détecter la fumée',
    'intensite':   '📊 Évaluer l\'intensité',
    'superficie':  '📏 Estimer la superficie',
    'rapport':     '📡 Envoyer un rapport',
    'gps':         '📍 Localiser (GPS)',
    'extinction':  '🚒 Participer à l\'extinction',
    'evacuer':     '🚨 Évacuer la zone',
    'contacter':   '📞 Contacter l\'ingénieur',
    'eloigner':    '🚷 Éloigner les civils'
  };
  return actions[value] ?? value;
}
}
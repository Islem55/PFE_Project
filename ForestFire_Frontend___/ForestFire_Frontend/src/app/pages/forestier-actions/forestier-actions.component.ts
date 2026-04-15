import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-forestier-actions',
  templateUrl: './forestier-actions.component.html',
  styleUrls: ['./forestier-actions.component.css']
})
export class ForestierActionsComponent implements OnInit {

  affectations: any[] = [];
  selectedAffectation: any = null;

  reponseForm = {
    statut: '',
    gravite: '',
    commentaire: '',
    coordonneeGPS: '',
    incendieConfirme: false,
    superficieEstimee: null
    //  personnesEvacuees SUPPRIMÉ
  };

  getStatuts(action: string): string[] {
    switch (action) {
      case 'verifier':
        return ['EN_COURS', 'CONFIRME', 'INFIRME', 'PROBLEME'];
      case 'evacuer':
        return ['EN_COURS', 'EVACUATION_OK', 'PROBLEME'];
      case 'surveiller':
      case 'patrouiller':
        return ['EN_COURS', 'TERMINE', 'PROBLEME'];
      default:
        return ['EN_COURS', 'TERMINE', 'PROBLEME'];
    }
  }

  getStatutLabel(statut: string): string {
    const labels: { [key: string]: string } = {
      'EN_COURS':      '🔄 En cours',
      'TERMINE':       '✅ Terminé',
      'PROBLEME':      '⚠️ Problème',
      'CONFIRME':      '🔥 Incendie confirmé',
      'INFIRME':       '✅ Pas d\'incendie',
      'EVACUATION_OK': '🚨 Évacuation réussie'
    };
    return labels[statut] ?? statut;
  }

  needsIncendieField(): boolean {
    return this.selectedAffectation?.action === 'verifier';
  }

  needsSuperficieField(): boolean {
    return this.selectedAffectation?.action === 'superficie';
  }

  //  needsEvacuationField() SUPPRIMÉ

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user?.id) {
      this.loadAffectations(user.id);
    }
  }

  loadAffectations(forestierId: number): void {
    this.http.get<any[]>(
      `http://localhost:8082/affectations/par-forestier/${forestierId}`
    ).subscribe({
      next: (data) => this.affectations = data,
      error: (err)  => console.error('Erreur chargement missions', err)
    });
  }

  openReponse(affectation: any): void {
    this.selectedAffectation = affectation;
    this.reponseForm = {
      statut: 'EN_COURS',
      gravite: 'FAIBLE',
      commentaire: '',
      coordonneeGPS: '',
      incendieConfirme: false,
      superficieEstimee: null
    };
  }

  closeReponse(): void {
    this.selectedAffectation = null;
  }

  envoyerReponse(): void {
    if (!this.selectedAffectation) return;

    const body = {
      affectation:       { id: this.selectedAffectation.id },
      statut:            this.reponseForm.statut,
      gravite:           this.reponseForm.gravite,
      commentaire:       this.reponseForm.commentaire,
      coordonneeGPS:    this.reponseForm.coordonneeGPS,
      incendieConfirme:  this.reponseForm.incendieConfirme,
      superficieEstimee: this.reponseForm.superficieEstimee
      //  personnesEvacuees SUPPRIMÉ
    };

    this.http.post('http://localhost:8082/reponses/ajouter', body).subscribe({
      next: () => {
        alert('✅ Réponse envoyée avec succès !');
        this.closeReponse();
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        this.loadAffectations(user.id);
      },
      error: (err) => console.error('Erreur envoi réponse', err)
    });
  }

  getActionLabel(value: string): string {
    const actions: { [key: string]: string } = {
      'surveiller':  '👀 Surveiller cette zone',
      'verifier':    '🔥 Vérifier la présence d\'un incendie',
      'patrouiller': '🚶 Effectuer une patrouille',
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
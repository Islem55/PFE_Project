import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  SecteurService,
  SecteurGroupe
} from 'src/app/services/secteur.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-billing',
  templateUrl: './secteur.component.html',
  styleUrls: ['./secteur.component.css']
})
export class SecteurComponent implements OnInit, OnDestroy {

  secteursGroupes: SecteurGroupe[] = [];
  gouvernorats:    string[]         = [];

  message = '';
  error   = '';

  isModalOpen       = false;
  isModalOpene      = false;
  isMapOpen         = false;
  isDeleteModalOpen = false;
  secteurToDelete:  SecteurGroupe | null = null;

  editSecteurId:  number | null = null;
  editNomSecteur: string        = '';

  isMapSelectOpen  = false;
  isMapSelectOpene = false;
  selectedGouvernorats: string[] = [];

  pendingFilter:     string | null = null;
  pendingSelectMode: any           = null;

  selectedColor  = '#e85d04';
  selectedColorE = '#e85d04';

  colorOptions = [
    { label: 'Orange',      value: '#e85d04' },
    { label: 'Vert forêt',  value: '#0d4a28' },
    { label: 'Marron',      value: '#b07d1a' },
    { label: 'Bleu',        value: '#1e40af' },
    { label: 'Rouge',       value: '#dc2626' },
    { label: 'Violet',      value: '#6d28d9' },
    { label: 'Teal',        value: '#0f766e' },
    { label: 'Rose',        value: '#db2777' },
    { label: 'Jaune',       value: '#ca8a04' },
    { label: 'Indigo',      value: '#4338ca' },
    { label: 'Cyan',        value: '#0891b2' },
    { label: 'Lime',        value: '#4d7c0f' },
    { label: 'Amber',       value: '#d97706' },
    { label: 'Slate',       value: '#475569' },
    { label: 'Emerald',     value: '#059669' },
    { label: 'Fuchsia',     value: '#a21caf' },
  ];

  mapUrl:       SafeResourceUrl;
  mapSelectUrl: SafeResourceUrl;

  private messageListener: (event: MessageEvent) => void;

  secteurForm: FormGroup;
  editForm:    FormGroup;

  constructor(
    private fb:             FormBuilder,
    private secteurService: SecteurService,
    private sanitizer:      DomSanitizer
  ) {
    this.secteurForm = this.fb.group({
      nomSecteur:  ['', Validators.required],
      nomGov:      ['', Validators.required],
      description: ['', Validators.required],
    });

    this.editForm = this.fb.group({
      nomSecteur:  ['', Validators.required],
      nomGov:      ['', Validators.required],
      description: ['', Validators.required],
    });

    const mapPath = 'assets/secteur_map/index.html';
    this.mapUrl       = this.sanitizer.bypassSecurityTrustResourceUrl(mapPath);
    this.mapSelectUrl = this.sanitizer.bypassSecurityTrustResourceUrl(mapPath);

    this.messageListener = (event: MessageEvent) => {
      if (!event.data?.type) return;

      if (event.data.type === 'map_ready') {
        if (this.pendingFilter) {
          this.notifierCarte('filter_secteur', { nomSecteur: this.pendingFilter });
          this.pendingFilter = null;
        }
        if (this.pendingSelectMode) {
          this.notifierCarte('enter_select_mode', this.pendingSelectMode);
          this.pendingSelectMode = null;
        }
        this.updateMapColors();
        return;
      }

      if (event.data.type === 'gouvernorats_selected') {
        const govs: string[] = event.data.gouvernorats || [];
        if (this.isMapSelectOpen) {
          this.selectedGouvernorats = govs;
          this.secteurForm.patchValue({ nomGov: govs[0] || '' });
          this.isMapSelectOpen = false;
          this.message = `✅ ${govs.length} gouvernorat(s) sélectionné(s)`;
          setTimeout(() => this.message = '', 3000);
        }
        if (this.isMapSelectOpene) {
          this.selectedGouvernorats = govs;
          this.editForm.patchValue({ nomGov: govs[0] || '' });
          this.isMapSelectOpene = false;
          this.message = `✅ ${govs.length} gouvernorat(s) sélectionné(s)`;
          setTimeout(() => this.message = '', 3000);
        }
      }
    };
    window.addEventListener('message', this.messageListener);
  }

  ngOnInit(): void {
    this.loadSecteurs();
    this.loadGouvernorats();
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.messageListener);
  }

  // ══════════════════════════════════════════
  // CHARGEMENT
  // ══════════════════════════════════════════
  loadGouvernorats(): void {
    this.secteurService.getGouvernorats().subscribe({
      next: (data) => { this.gouvernorats = data; },
      error: () => {
        this.gouvernorats = [
          'Ariana','Béja','Ben Arous','Bizerte','Gabès','Gafsa',
          'Jendouba','Kairouan','Kasserine','Kébili','Le Kef',
          'Mahdia','La Manouba','Médenine','Monastir','Nabeul',
          'Sfax','Sidi Bouzid','Siliana','Sousse','Tataouine',
          'Tozeur','Tunis','Zaghouan'
        ];
      }
    });
  }

  loadSecteurs(): void {
    this.secteurService.getAllSecteursGroupes().subscribe({
      next: (data) => {
        this.secteursGroupes = data;
        this.updateMapColors();
      },
      error: () => {
        this.error = 'Erreur lors du chargement des secteurs.';
      }
    });
  }

  // ══════════════════════════════════════════
  // CARTE
  // ══════════════════════════════════════════
  openMap(): void {
    this.pendingFilter = null;
    this.isMapOpen = true;
  }

  closeMap(): void {
    this.isMapOpen = false;
    this.pendingFilter = null;
  }

  filtrerSecteur(nomSecteur: string): void {
    this.pendingFilter = nomSecteur;
    this.isMapOpen = true;
    setTimeout(() => {
      if (this.pendingFilter) {
        this.notifierCarte('filter_secteur', { nomSecteur: this.pendingFilter });
        this.pendingFilter = null;
      }
    }, 1500);
  }

  voirTousSecteurs(): void {
    this.pendingFilter = null;
    this.isMapOpen = true;
    setTimeout(() => {
      this.notifierCarte('show_all_secteurs');
      this.updateMapColors();
    }, 1500);
  }

  updateMapColors(): void {
    if (this.secteursGroupes.length === 0) return;
    const secteurs = this.secteursGroupes.map(s => ({
      nomSecteur:   s.nomSecteur,
      couleur:      s.couleur || '#e85d04',
      gouvernorats: s.gouvernorats || []
    }));
    this.notifierCarte('update_secteur_colors', { secteurs });
  }

  // ══════════════════════════════════════════
  // MODAL AJOUT
  // ══════════════════════════════════════════
  openModal(): void {
    this.secteurForm.reset();
    this.selectedGouvernorats = [];
    this.selectedColor = '#e85d04';
    this.isModalOpen = true;
  }

  closeModal(): void { this.isModalOpen = false; }

  openMapSelect(): void {
    const usedGovs = this.getAllUsedGouvernorats();
    this.pendingSelectMode = { usedGovs, color: this.selectedColor };
    this.isMapSelectOpen = true;
    setTimeout(() => {
      if (this.pendingSelectMode) {
        this.notifierCarte('enter_select_mode', this.pendingSelectMode);
        this.pendingSelectMode = null;
      }
    }, 1500);
  }

  closeMapSelect(): void {
    this.isMapSelectOpen = false;
    this.pendingSelectMode = null;
    this.notifierCarte('exit_select_mode');
  }

  onColorChange(color: string): void {
    this.selectedColor = color;
    if (this.isMapSelectOpen) this.notifierCarte('update_color', { color });
  }

  onGouvernoratChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.secteurForm.patchValue({ nomGov: val });
    if (val && !this.selectedGouvernorats.includes(val)) {
      this.selectedGouvernorats.push(val);
    }
  }

  onSubmit(): void {
    if (this.secteurForm.invalid) return;

    const val = this.secteurForm.value;
    const govsToSave = this.selectedGouvernorats.length > 0
      ? this.selectedGouvernorats
      : [val.nomGov];

    const requests = govsToSave.map(gov => ({
      nomSecteur:  val.nomSecteur,
      nomGov:      gov,
      description: val.description,
      couleur:     this.selectedColor
    }));

    let saved = 0;
    requests.forEach(payload => {
      this.secteurService.ajouterSecteur(payload).subscribe({
        next: () => {
          saved++;
          if (saved === requests.length) {
            this.message = `✅ Secteur "${val.nomSecteur}" ajouté (${saved} gouvernorat(s)).`;
            this.error = '';
            this.closeModal();
            this.secteurService.getAllSecteursGroupes().subscribe({
              next: (data) => {
                this.secteursGroupes = data;
                setTimeout(() => {
                  this.updateMapColors();
                  this.notifierCarte('reload_secteurs');
                }, 600);
              }
            });
            setTimeout(() => this.message = '', 4000);
          }
        },
        error: (err) => {
          this.error = err?.error || 'Erreur lors de l\'ajout.';
          this.message = '';
        }
      });
    });
  }

  // ══════════════════════════════════════════
  // MODAL MODIFICATION
  // ══════════════════════════════════════════
  openModale(s: SecteurGroupe): void {
    this.editSecteurId  = s.id;
    this.editNomSecteur = s.nomSecteur;
    this.selectedGouvernorats = [...(s.gouvernorats || [])];
    this.selectedColorE = s.couleur || '#e85d04';
    this.editForm.patchValue({
      nomSecteur:  s.nomSecteur,
      nomGov:      s.gouvernorats?.[0] || '',
      description: s.description || '',
    });
    this.isModalOpene = true;
  }

  closeModale(): void {
    this.isModalOpene   = false;
    this.editSecteurId  = null;
    this.editNomSecteur = '';
  }

  openMapSelecte(): void {
    const usedGovs = this.getAllUsedGouvernorats(this.editNomSecteur);
    this.pendingSelectMode = { usedGovs, color: this.selectedColorE };
    this.isMapSelectOpene = true;
    setTimeout(() => {
      if (this.pendingSelectMode) {
        this.notifierCarte('enter_select_mode', this.pendingSelectMode);
        this.pendingSelectMode = null;
      }
    }, 1500);
  }

  closeMapSelecte(): void {
    this.isMapSelectOpene = false;
    this.pendingSelectMode = null;
    this.notifierCarte('exit_select_mode');
  }

  onColorChangeE(color: string): void {
    this.selectedColorE = color;
    if (this.isMapSelectOpene) this.notifierCarte('update_color', { color });
  }

  onGouvernoratChangee(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.editForm.patchValue({ nomGov: val });
    if (val && !this.selectedGouvernorats.includes(val)) {
      this.selectedGouvernorats.push(val);
    }
  }

  // ✅ MODIFICATION — UPDATE direct, pas de supprimer/réinsérer
  onSubmite(): void {
    if (this.editForm.invalid || !this.editSecteurId) return;

    const val = this.editForm.value;
    const govsToSave = this.selectedGouvernorats.length > 0
      ? this.selectedGouvernorats
      : [val.nomGov];

    const payload = {
      nomSecteur:   val.nomSecteur,
      gouvernorats: govsToSave,
      description:  val.description,
      couleur:      this.selectedColorE
    };

    this.secteurService.modifierSecteurComplet(this.editNomSecteur, payload).subscribe({
      next: () => {
        this.message = `✅ Secteur modifié (${govsToSave.length} gouvernorat(s)).`;
        this.error = '';
        this.closeModale();
        this.secteurService.getAllSecteursGroupes().subscribe({
          next: (data) => {
            this.secteursGroupes = data;
            setTimeout(() => {
              this.updateMapColors();
              this.notifierCarte('reload_secteurs');
            }, 600);
          }
        });
        setTimeout(() => this.message = '', 4000);
      },
      error: (err) => {
        this.error = err?.error || 'Erreur lors de la modification.';
        this.message = '';
      }
    });
  }

  // ══════════════════════════════════════════
  // SUPPRESSION
  // ══════════════════════════════════════════
  confirmDeleteSecteur(s: SecteurGroupe): void {
    this.secteurToDelete   = s;
    this.isDeleteModalOpen = true;
  }

  cancelDelete(): void {
    this.secteurToDelete   = null;
    this.isDeleteModalOpen = false;
  }

  executeDelete(): void {
    if (!this.secteurToDelete) return;
    const s = this.secteurToDelete;
    this.secteurService.supprimerSecteurComplet(s.nomSecteur).subscribe({
      next: () => {
        this.message = `✅ Secteur "${s.nomSecteur}" supprimé.`;
        this.error = '';
        this.secteurService.getAllSecteursGroupes().subscribe({
          next: (data) => {
            this.secteursGroupes = data;
            setTimeout(() => {
              this.updateMapColors();
              this.notifierCarte('reload_secteurs');
            }, 600);
          }
        });
        setTimeout(() => this.message = '', 4000);
      },
      error: () => { this.error = 'Erreur lors de la suppression.'; }
    });
    this.cancelDelete();
  }

  // ══════════════════════════════════════════
  // UTILITAIRES
  // ══════════════════════════════════════════
  getAllUsedGouvernorats(excludeSecteur?: string): string[] {
    const used: string[] = [];
    this.secteursGroupes.forEach(s => {
      if (excludeSecteur && s.nomSecteur === excludeSecteur) return;
      (s.gouvernorats || []).forEach(g => {
        if (!used.includes(g)) used.push(g);
      });
    });
    return used;
  }

  notifierCarte(type: string, data?: any): void {
    const iframes = document.querySelectorAll<HTMLIFrameElement>('iframe');
    iframes.forEach(iframe => {
      try { iframe.contentWindow?.postMessage({ type, ...data }, '*'); }
      catch(e) {}
    });
  }

  removeGouvernorat(gov: string): void {
    this.selectedGouvernorats = this.selectedGouvernorats.filter(g => g !== gov);
  }

  getSecteurColor(s: SecteurGroupe): string {
    return s.couleur || '#e85d04';
  }
}
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ZoneService, ZoneGroupe } from 'src/app/services/zone.service.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-zone',
  templateUrl: './zone.component.html',
  styleUrls: ['./zone.component.css']
})
export class ZoneComponent implements OnInit, OnDestroy {

  zonesGroupes:    ZoneGroupe[] = [];
  secteurs:        any[]        = [];
  delegations:     string[]     = [];
  usedDelegations: string[]     = [];

  message = '';
  error   = '';

  isModalOpen       = false;
  isModalOpene      = false;
  isMapOpen         = false;
  isDeleteModalOpen = false;
  isMapSelectOpen   = false;
  isMapSelectOpene  = false;

  zoneToDelete: ZoneGroupe | null = null;
  editNomZone   = '';

  selectedDelegations: string[] = [];
  selectedColor        = '#e85d04';
  selectedColorE       = '#e85d04';

  pendingFilter:     string | null = null;
  pendingSelectMode: any           = null;

  colorOptions = [
    { label: 'Orange',     value: '#e85d04' },
    { label: 'Vert forêt', value: '#0d4a28' },
    { label: 'Marron',     value: '#b07d1a' },
    { label: 'Bleu',       value: '#1e40af' },
    { label: 'Rouge',      value: '#dc2626' },
    { label: 'Violet',     value: '#6d28d9' },
    { label: 'Teal',       value: '#0f766e' },
    { label: 'Rose',       value: '#db2777' },
    { label: 'Jaune',      value: '#ca8a04' },
    { label: 'Indigo',     value: '#4338ca' },
    { label: 'Cyan',       value: '#0891b2' },
    { label: 'Lime',       value: '#4d7c0f' },
    { label: 'Amber',      value: '#d97706' },
    { label: 'Slate',      value: '#475569' },
    { label: 'Emerald',    value: '#059669' },
    { label: 'Fuchsia',    value: '#a21caf' },
  ];

  mapUrl:       SafeResourceUrl;
  mapSelectUrl: SafeResourceUrl;

  private messageListener: (event: MessageEvent) => void;
  private retryIntervals: any[] = [];

  zoneForm: FormGroup;
  editForm: FormGroup;

  constructor(
    private fb:          FormBuilder,
    private zoneService: ZoneService,
    private sanitizer:   DomSanitizer
  ) {
    this.zoneForm = this.fb.group({
      nomZone:    ['', Validators.required],
      nomSecteur: ['', Validators.required],
      nomGov:     [''],
      nomDele:    [''],
    });
    this.editForm = this.fb.group({
      nomZone:    ['', Validators.required],
      nomSecteur: ['', Validators.required],
      nomGov:     [''],
      nomDele:    [''],
    });

    const mapPath     = 'assets/zone_map/index.html';
    this.mapUrl       = this.sanitizer.bypassSecurityTrustResourceUrl(mapPath);
    this.mapSelectUrl = this.sanitizer.bypassSecurityTrustResourceUrl(mapPath);

    this.messageListener = (event: MessageEvent) => {
      if (!event.data?.type) return;
      const d = event.data;

      switch (d.type) {

        case 'map_ready':
          // ✅ Carte prête — envoyer les commandes en attente
          console.log('[ZoneComponent] map_ready reçu — fieldGov:', d.fieldGov, '| fieldDele:', d.fieldDele);
          this.clearRetryIntervals();
          if (this.pendingSelectMode && (this.isMapSelectOpen || this.isMapSelectOpene)) {
            this.sendSelectMode(this.pendingSelectMode);
          }
          if (this.pendingFilter && this.isMapOpen) {
            this.sendToAllIframes('update_zone_colors', { zones: this.buildZonesPayload() });
            this.sendToAllIframes('filter_zone', { nomZone: this.pendingFilter });
            this.pendingFilter = null;
          }
          this.sendToAllIframes('update_zone_colors', { zones: this.buildZonesPayload() });
          break;

        case 'debug_info':
          // ✅ Message de debug depuis la carte
          console.error('[ZoneComponent] DEBUG depuis carte:', d.message);
          console.error('[ZoneComponent] fieldGov:', d.fieldGov, '| fieldDele:', d.fieldDele);
          console.error('[ZoneComponent] Exemples gov dans GeoJSON:', d.samples);
          // Afficher l'erreur à l'utilisateur
          this.error = `Problème carte: "${d.message}". Voir console pour détails.`;
          setTimeout(() => (this.error = ''), 6000);
          break;

        case 'delegations_selected':
          const deles: string[] = d.delegations || [];
          this.clearRetryIntervals();
          if (this.isMapSelectOpen) {
            deles.forEach((del: string) => {
              if (!this.selectedDelegations.includes(del)) this.selectedDelegations.push(del);
            });
            this.zoneForm.patchValue({ nomDele: deles[0] || '' });
            this.isMapSelectOpen   = false;
            this.pendingSelectMode = null;
            this.message = `✅ ${deles.length} délégation(s) sélectionnée(s) via carte.`;
            setTimeout(() => (this.message = ''), 3000);
          }
          if (this.isMapSelectOpene) {
            deles.forEach((del: string) => {
              if (!this.selectedDelegations.includes(del)) this.selectedDelegations.push(del);
            });
            this.editForm.patchValue({ nomDele: deles[0] || '' });
            this.isMapSelectOpene  = false;
            this.pendingSelectMode = null;
            this.message = `✅ ${deles.length} délégation(s) sélectionnée(s) via carte.`;
            setTimeout(() => (this.message = ''), 3000);
          }
          break;
      }
    };
    window.addEventListener('message', this.messageListener);
  }

  ngOnInit(): void {
    this.loadZones();
    this.loadSecteurs();
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.messageListener);
    this.clearRetryIntervals();
  }

  // ══ HELPERS ══
  private buildZonesPayload() {
    return this.zonesGroupes.map(z => ({
      nomZone:     z.nomZone,
      couleur:     z.couleur || '#e85d04',
      delegations: z.delegations || []
    }));
  }

  private sendToAllIframes(type: string, data?: any): void {
    document.querySelectorAll<HTMLIFrameElement>('iframe').forEach(iframe => {
      try { iframe.contentWindow?.postMessage({ type, ...data }, '*'); } catch (e) {}
    });
  }

  // ✅ Envoie enter_select_mode avec retry automatique toutes les 700ms
  private sendSelectMode(payload: any): void {
    this.clearRetryIntervals();
    let attempts = 0;
    const maxAttempts = 8;
    const send = () => {
      if (attempts >= maxAttempts) return;
      if (!this.isMapSelectOpen && !this.isMapSelectOpene) return;
      console.log('[ZoneComponent] sendSelectMode tentative', attempts + 1, '— nomGov:', payload.nomGov);
      this.sendToAllIframes('enter_select_mode', payload);
      this.sendToAllIframes('update_zone_colors', { zones: this.buildZonesPayload() });
      attempts++;
    };
    send(); // première tentative immédiate
    const interval = setInterval(() => {
      if (attempts >= maxAttempts || (!this.isMapSelectOpen && !this.isMapSelectOpene)) {
        clearInterval(interval);
        return;
      }
      send();
    }, 700);
    this.retryIntervals.push(interval);
  }

  private clearRetryIntervals(): void {
    this.retryIntervals.forEach(id => clearInterval(id));
    this.retryIntervals = [];
  }

  // ══ CHARGEMENT ══
  loadZones(): void {
    this.zoneService.getAllZonesGroupes().subscribe({
      next: (data) => { this.zonesGroupes = data; this.updateMapColors(); },
      error: () => { this.error = 'Erreur chargement zones.'; }
    });
  }

  loadSecteurs(): void {
    this.zoneService.getSecteursGroupes().subscribe({
      next: (data) => { this.secteurs = data; }
    });
  }

  // ══ SECTEUR ══
  onSecteurChange(event: Event): void {
    const nomSecteur = (event.target as HTMLSelectElement).value;
    this.zoneForm.patchValue({ nomSecteur, nomGov: '', nomDele: '' });
    this.selectedDelegations = [];
    this.delegations = [];
    this.sendToAllIframes('set_active_secteur', { nomSecteur });
  }

  onSecteurChangeE(event: Event): void {
    const nomSecteur = (event.target as HTMLSelectElement).value;
    this.editForm.patchValue({ nomSecteur, nomGov: '', nomDele: '' });
    this.selectedDelegations = [];
    this.delegations = [];
    this.sendToAllIframes('set_active_secteur', { nomSecteur });
  }

  getGouvernoratsBySecteur(nomSecteur: string): string[] {
    const s = this.secteurs.find((x: any) => x.nomSecteur === nomSecteur);
    return s?.gouvernorats || [];
  }

  

  // ══ GOUVERNORAT ══
 /* onGovChange(event: Event): void {
    const nomGov = (event.target as HTMLSelectElement).value;
    this.zoneForm.patchValue({ nomGov, nomDele: '' });
    this.selectedDelegations = [];
    if (nomGov) this.loadDelegationsByGov(nomGov);
  }
*/
onGovChange(event: Event): void {
  const nomGov = (event.target as HTMLSelectElement).value;

  this.zoneForm.patchValue({ nomGov, nomDele: '' });
  this.selectedDelegations = [];

  if (nomGov) {
    this.loadDelegationsByGov(nomGov);

    
    this.sendToAllIframes('load_delegations', {
      nomGov: nomGov
    });
  }
}
  onGovChangeE(event: Event): void {
    const nomGov = (event.target as HTMLSelectElement).value;
    this.editForm.patchValue({ nomGov, nomDele: '' });
    this.selectedDelegations = [];
    if (nomGov) this.loadDelegationsByGov(nomGov);
  }

  loadDelegationsByGov(nomGov: string): void {
    this.zoneService.getDelegationsByGov(nomGov).subscribe({
      next: (data) => { this.delegations = data; },
      error: () => { this.delegations = []; }
    });
  }

  // ══ DÉLÉGATION ══
  onDeleChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    if (!val) return;
    if (this.usedDelegations.includes(val)) {
      this.error = `⚠️ "${val}" est déjà assignée à une autre zone.`;
      setTimeout(() => (this.error = ''), 3000);
      this.zoneForm.patchValue({ nomDele: '' });
      return;
    }
    if (!this.selectedDelegations.includes(val)) this.selectedDelegations.push(val);
    this.zoneForm.patchValue({ nomDele: '' });
  }

  onDeleChangeE(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    if (!val) return;
    if (this.getUsedByOthers().includes(val)) {
      this.error = `⚠️ "${val}" est déjà assignée à une autre zone.`;
      setTimeout(() => (this.error = ''), 3000);
      this.editForm.patchValue({ nomDele: '' });
      return;
    }
    if (!this.selectedDelegations.includes(val)) this.selectedDelegations.push(val);
    this.editForm.patchValue({ nomDele: '' });
  }

  removeDelegation(d: string): void {
    this.selectedDelegations = this.selectedDelegations.filter(x => x !== d);
  }

  getUsedByOthers(): string[] {
    return this.zonesGroupes.filter(z => z.nomZone !== this.editNomZone).flatMap(z => z.delegations || []);
  }

  getAllUsedDelegations(excludeZone?: string): string[] {
    return this.zonesGroupes.filter(z => !excludeZone || z.nomZone !== excludeZone).flatMap(z => z.delegations || []);
  }

  // ══ CARTE VUE ══
  voirToutesZones(): void {
    this.isMapOpen = true;
    setTimeout(() => {
      this.sendToAllIframes('show_all');
      this.updateMapColors();
    }, 2000);
  }

  closeMap(): void {
    this.isMapOpen = false;
    this.pendingFilter = null;
  }

  filtrerZone(nomZone: string): void {
    this.pendingFilter = nomZone;
    this.isMapOpen = true;
    setTimeout(() => {
      this.sendToAllIframes('update_zone_colors', { zones: this.buildZonesPayload() });
      this.sendToAllIframes('filter_zone', { nomZone });
      this.pendingFilter = null;
    }, 1800);
  }

  updateMapColors(): void {
    this.sendToAllIframes('update_zone_colors', { zones: this.buildZonesPayload() });
  }

  // ══ CARTE SÉLECTION — AJOUT ✅ ══
  openMapSelect(): void {
    const nomGov = this.zoneForm.get('nomGov')?.value || null;
    if (!nomGov) {
      this.error = 'Choisissez d\'abord un gouvernorat avant d\'ouvrir la carte.';
      setTimeout(() => (this.error = ''), 3000);
      return;
    }
    const payload = {
      usedDeles:  this.getAllUsedDelegations(),
      color:      this.selectedColor,
      nomGov,
      nomSecteur: this.zoneForm.get('nomSecteur')?.value || null,
      zones:      this.buildZonesPayload()
    };
    this.pendingSelectMode = payload;
    this.isMapSelectOpen   = true;
    console.log('[ZoneComponent] openMapSelect — nomGov:', nomGov);
    // Démarrer le retry immédiatement (la carte se charge en parallèle)
    setTimeout(() => this.sendSelectMode(payload), 1000);
  }

  closeMapSelect(): void {
    this.isMapSelectOpen   = false;
    this.pendingSelectMode = null;
    this.clearRetryIntervals();
    this.sendToAllIframes('exit_select_mode');
  }

  // ══ CARTE SÉLECTION — MODIFICATION ✅ ══
  openMapSelecte(): void {
    const nomGov = this.editForm.get('nomGov')?.value || null;
    if (!nomGov) {
      this.error = 'Choisissez d\'abord un gouvernorat avant d\'ouvrir la carte.';
      setTimeout(() => (this.error = ''), 3000);
      return;
    }
    const payload = {
      usedDeles:  this.getAllUsedDelegations(this.editNomZone),
      color:      this.selectedColorE,
      nomGov,
      nomSecteur: this.editForm.get('nomSecteur')?.value || null,
      zones:      this.buildZonesPayload()
    };
    this.pendingSelectMode = payload;
    this.isMapSelectOpene  = true;
    console.log('[ZoneComponent] openMapSelecte — nomGov:', nomGov);
    setTimeout(() => this.sendSelectMode(payload), 1000);
  }

  closeMapSelecte(): void {
    this.isMapSelectOpene  = false;
    this.pendingSelectMode = null;
    this.clearRetryIntervals();
    this.sendToAllIframes('exit_select_mode');
  }

  onColorChange(color: string): void {
    this.selectedColor = color;
    if (this.isMapSelectOpen) this.sendToAllIframes('update_color', { color });
  }



  
  onColorChangeE(color: string): void {
    this.selectedColorE = color;
    if (this.isMapSelectOpene) this.sendToAllIframes('update_color', { color });
  }

  // ══ AJOUT ══
  openModal(): void {
    this.zoneForm.reset();
    this.selectedDelegations = [];
    this.delegations         = [];
    this.selectedColor       = '#e85d04';
    this.error               = '';
    this.zoneService.getDelegationsUtilisees().subscribe({
      next: (data) => { this.usedDelegations = data; }
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.sendToAllIframes('set_active_secteur', { nomSecteur: null });
  }

  onSubmit(): void {
    const val = this.zoneForm.value;
    if (!val.nomZone || !val.nomSecteur) { this.error = 'Nom de zone et secteur obligatoires.'; return; }
    if (this.selectedDelegations.length === 0) { this.error = 'Sélectionnez au moins une délégation.'; return; }
    this.zoneService.ajouterZone({
      nomZone: val.nomZone, nomSecteur: val.nomSecteur,
      nomGov: val.nomGov || '', delegations: this.selectedDelegations, couleur: this.selectedColor
    }).subscribe({
      next: () => {
        this.message = `✅ Zone "${val.nomZone}" ajoutée (${this.selectedDelegations.length} délégation(s)).`;
        this.error = ''; this.closeModal(); this.reloadZones();
        setTimeout(() => (this.message = ''), 4000);
      },
      error: (err: any) => { this.error = err?.error || 'Erreur lors de l\'ajout.'; }
    });
  }

  // ══ MODIFICATION ══
  openModale(z: ZoneGroupe): void {
    this.editNomZone         = z.nomZone;
    this.selectedDelegations = [...(z.delegations || [])];
    this.selectedColorE      = z.couleur || '#e85d04';
    this.error               = '';
    this.editForm.patchValue({ nomZone: z.nomZone, nomSecteur: z.nomSecteur, nomGov: z.nomGov || '', nomDele: '' });
    if (z.nomGov) this.loadDelegationsByGov(z.nomGov);
    this.sendToAllIframes('set_active_secteur', { nomSecteur: z.nomSecteur });
    this.isModalOpene = true;
  }

  closeModale(): void {
    this.isModalOpene = false; this.editNomZone = '';
    this.sendToAllIframes('set_active_secteur', { nomSecteur: null });
  }

  onSubmite(): void {
    const val = this.editForm.value;
    if (!val.nomZone) return;
    if (this.selectedDelegations.length === 0) { this.error = 'Sélectionnez au moins une délégation.'; return; }
    this.zoneService.modifierZone(this.editNomZone, {
      nomZone: val.nomZone, nomSecteur: val.nomSecteur,
      nomGov: val.nomGov || '', delegations: this.selectedDelegations, couleur: this.selectedColorE
    }).subscribe({
      next: () => {
        this.message = `✅ Zone modifiée.`; this.error = '';
        this.closeModale(); this.reloadZones();
        setTimeout(() => (this.message = ''), 4000);
      },
      error: (err: any) => { this.error = err?.error || 'Erreur modification.'; }
    });
  }

  // ══ SUPPRESSION ══
  confirmDelete(z: ZoneGroupe): void { this.zoneToDelete = z; this.isDeleteModalOpen = true; }
  cancelDelete(): void { this.zoneToDelete = null; this.isDeleteModalOpen = false; }
  executeDelete(): void {
    if (!this.zoneToDelete) return;
    const z = this.zoneToDelete;
    this.zoneService.supprimerZone(z.nomZone).subscribe({
      next: () => {
        this.message = `✅ Zone "${z.nomZone}" supprimée.`; this.error = '';
        this.reloadZones(); setTimeout(() => (this.message = ''), 4000);
      },
      error: () => { this.error = 'Erreur suppression.'; }
    });
    this.cancelDelete();
  }

  // ══ UTILITAIRES ══
  reloadZones(): void {
    this.zoneService.getAllZonesGroupes().subscribe({
      next: (data) => { this.zonesGroupes = data; setTimeout(() => this.updateMapColors(), 600); }
    });
  }

  // Gardé pour compatibilité template
  notifierCarte(type: string, data?: any): void { this.sendToAllIframes(type, data); }

  getZoneColor(z: ZoneGroupe): string { return z.couleur || '#e85d04'; }
  getTotalDelegations(): number { return this.zonesGroupes.reduce((s, z) => s + (z.nombreDelegations || 0), 0); }
  getZonesParType(type: string): number { return this.zonesGroupes.filter(z => (z.typeZone || 'dele') === type).length; }

  getSecteurStats(): { nomSecteur: string; count: number; couleur: string }[] {
    const map = new Map<string, { count: number; couleur: string }>();
    const couleurs: { [k: string]: string } = { 'strict1': '#0d4a28', 'strict2': '#b07d1a', 'strict3': '#e85d04' };
    this.zonesGroupes.forEach(z => {
      const e = map.get(z.nomSecteur);
      if (e) e.count++; else map.set(z.nomSecteur, { count: 1, couleur: couleurs[z.nomSecteur] || '#e85d04' });
    });
    return Array.from(map.entries()).map(([nomSecteur, v]) => ({ nomSecteur, ...v }));
  }

  getTopZones(): ZoneGroupe[] {
    return [...this.zonesGroupes].sort((a, b) => (b.nombreDelegations || 0) - (a.nombreDelegations || 0)).slice(0, 5);
  }

  getBarWidth(z: ZoneGroupe): number {
    const max = Math.max(...this.zonesGroupes.map(x => x.nombreDelegations || 0), 1);
    return Math.round(((z.nombreDelegations || 0) / max) * 100);
  }

  getDelegationsSlice(z: ZoneGroupe): string[] { return (z.delegations || []).slice(0, 3); }
  getDelegationsRestCount(z: ZoneGroupe): number { return Math.max(0, (z.delegations || []).length - 3); }
  hasDelegationsMore(z: ZoneGroupe): boolean { return (z.delegations || []).length > 3; }
}
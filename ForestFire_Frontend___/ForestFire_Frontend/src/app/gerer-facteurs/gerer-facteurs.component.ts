import { Component, OnInit, ChangeDetectorRef} from '@angular/core';
import {FacteurService, FacteurDTO, FacteurEntity, TypeFacteur} from 'src/app/services/facteur.service';

@Component({
  selector: 'app-facteurs',
  templateUrl: './gerer-facteurs.component.html',
  styleUrls: ['./gerer-facteurs.component.css']
})
export class GererFacteursComponent implements OnInit {
unitesParType: any = {
  'TOPOGRAPHIQUE': ['degré', 'mètre', 'pourcentage'],
  'BIOCLIMATIQUE': ['°C', 'hPa', 'mm', 'km/h', '% Humidité'],
  'PROXIMITE': ['mètre', 'kilomètre', 'indice']
};
  // ── Données ────────────────────────────────────────────────
  facteurs: FacteurDTO[]        = [];
  facteursFiltres: FacteurDTO[] = [];
  isLoading = false;
 
  // ── Recherche & filtre ──────────────────────────────────────
  searchTerm   = '';
  filtreType: TypeFacteur | '' = '';
  types: TypeFacteur[] = ['TOPOGRAPHIQUE', 'BIOCLIMATIQUE', 'PROXIMITE'];
 
  // ── Sidebar responsive ──────────────────────────────────────
  // Synchronisé avec SidebarComponent via localStorage
  get isSidebarCollapsed(): boolean {
    return localStorage.getItem('sidebarCollapsed') === 'true';
  }
 
  // ── Modal Ajouter/Modifier ─────────────────────────────────
  showFormModal = false;
  isEditing     = false;
  formFacteur: Partial<FacteurEntity> = {};
  formError     = '';
 
  // ── Modal Upload Raster ─────────────────────────────────────
  showRasterModal  = false;
  rasterFacteurId  = 0;
  rasterFacteurNom = '';
  rasterZoneId     = 0;
  rasterFile: File | null = null;
  rasterFileName   = '';
  rasterResult: any = null;
  rasterLoading    = false;
  rasterError      = '';
 
  // ── Feedback ───────────────────────────────────────────────
  successMsg = '';
  errorMsg   = '';
 
  // ── Pagination ─────────────────────────────────────────────
  page       = 1;
  pageSize   = 10;
  totalPages = 1;
 
  constructor(
    private facteurSvc: FacteurService,
    private cdr:        ChangeDetectorRef
  ) {}
 
  ngOnInit(): void { this.loadFacteurs(); }
 
  loadFacteurs(): void {
    this.isLoading = true;
    this.facteurSvc.getAllAvecValeurs().subscribe({
      next: (data) => {
        this.facteurs = data;
        this.appliquerFiltres();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMsg  = 'Impossible de charger les facteurs.';
        this.isLoading = false;
      }
    });
  }
 
  appliquerFiltres(): void {
    let result = [...this.facteurs];
    if (this.searchTerm.trim()) {
      const q = this.searchTerm.toLowerCase();
      result = result.filter(f =>
        f.nom.toLowerCase().includes(q) || f.code.toLowerCase().includes(q)
      );
    }
    if (this.filtreType) {
      result = result.filter(f => f.typeFacteur === this.filtreType);
    }
    this.totalPages      = Math.max(1, Math.ceil(result.length / this.pageSize));
    this.page            = Math.min(this.page, this.totalPages);
    this.facteursFiltres = result.slice((this.page - 1) * this.pageSize, this.page * this.pageSize);
  }
 
  onSearch(): void { this.page = 1; this.appliquerFiltres(); }
  onFilter(): void { this.page = 1; this.appliquerFiltres(); }
  prevPage(): void { if (this.page > 1) { this.page--; this.appliquerFiltres(); } }
  nextPage(): void { if (this.page < this.totalPages) { this.page++; this.appliquerFiltres(); } }
 
  getBadgeClass(type: TypeFacteur): string {
    switch (type) {
      case 'TOPOGRAPHIQUE': return 'badge-topo';
      case 'BIOCLIMATIQUE': return 'badge-bio';
      case 'PROXIMITE':     return 'badge-prox';
      default:              return 'badge-default';
    }
  }
 
  getBadgeLabel(type: TypeFacteur): string {
    switch (type) {
      case 'TOPOGRAPHIQUE': return 'TOPO';
      case 'BIOCLIMATIQUE': return 'BIO';
      case 'PROXIMITE':     return 'PROX';
      default:              return type;
    }
  }
 
  openAjouter(): void {
    this.formFacteur = { typeFacteur: 'TOPOGRAPHIQUE' };
    this.isEditing = false; this.showFormModal = true; this.formError = '';
  }
 
  openModifier(f: FacteurDTO): void {
    this.formFacteur = { id: f.id, code: f.code, nom: f.nom, typeFacteur: f.typeFacteur, unite: f.unite };
    this.isEditing = true; this.showFormModal = true; this.formError = '';
  }
 
  closeFormModal(): void { this.showFormModal = false; }
 
  soumettre(): void {
    if (!this.formFacteur.nom?.trim() || !this.formFacteur.code?.trim()) {
      this.formError = 'Le nom et le code sont obligatoires.'; return;
    }
    if (this.isEditing && this.formFacteur.id) {
      this.facteurSvc.modifier(this.formFacteur.id, this.formFacteur).subscribe({
        next: () => { this.showSuccess('Facteur modifié.'); this.closeFormModal(); this.loadFacteurs(); },
        error: () => { this.formError = 'Erreur lors de la modification.'; }
      });
    } else {
      this.facteurSvc.ajouter(this.formFacteur).subscribe({
        next: () => { this.showSuccess('Facteur ajouté.'); this.closeFormModal(); this.loadFacteurs(); },
        error: () => { this.formError = 'Erreur lors de l\'ajout.'; }
      });
    }
  }
 
  supprimer(f: FacteurDTO): void {
    if (!confirm(`Supprimer "${f.nom}" ?`)) return;
    this.facteurSvc.supprimer(f.id).subscribe({
      next: () => { this.showSuccess(`"${f.nom}" supprimé.`); this.loadFacteurs(); },
      error: () => { this.errorMsg = 'Erreur suppression.'; }
    });
  }
 
  openRaster(f: FacteurDTO): void {
    this.rasterFacteurId = f.id; this.rasterFacteurNom = f.nom;
    this.rasterZoneId = f.zoneId || 0; this.rasterFile = null;
    this.rasterFileName = ''; this.rasterResult = null;
    this.rasterError = ''; this.showRasterModal = true;
  }
 
  closeRasterModal(): void { this.showRasterModal = false; }
 
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (!file.name.endsWith('.tif') && !file.name.endsWith('.tiff')) {
        this.rasterError = 'Format invalide. Seuls .tif/.tiff acceptés.'; return;
      }
      this.rasterFile = file; this.rasterFileName = file.name; this.rasterError = '';
    }
  }
 
  uploadRaster(): void {
    if (!this.rasterFile)   { this.rasterError = 'Sélectionnez un fichier GeoTIFF.'; return; }
    if (!this.rasterZoneId) { this.rasterError = 'Saisissez l\'ID de la zone.'; return; }
    this.rasterLoading = true; this.rasterError = '';
    this.facteurSvc.uploadRaster(this.rasterFacteurId, this.rasterZoneId, this.rasterFile).subscribe({
      next: (res) => {
        this.rasterResult = res; this.rasterLoading = false;
        this.showSuccess(`Valeur extraite : ${res.valeurExtraite}`);
        this.loadFacteurs();
      },
      error: (err) => { this.rasterError = err.error || 'Erreur raster.'; this.rasterLoading = false; }
    });
  }
 
  showSuccess(msg: string): void {
    this.successMsg = msg; this.errorMsg = '';
    setTimeout(() => { this.successMsg = ''; this.cdr.detectChanges(); }, 3500);
  }
 
  trackById(_: number, f: FacteurDTO) { return f.id; }
 
  get pagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
}
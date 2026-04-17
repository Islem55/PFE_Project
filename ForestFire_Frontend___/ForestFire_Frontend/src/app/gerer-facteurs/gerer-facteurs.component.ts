import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FacteurService, FacteurEntity, TypeFacteur } from 'src/app/services/facteur.service';

@Component({
  selector: 'app-facteurs',
  templateUrl: './gerer-facteurs.component.html',
  styleUrls: ['./gerer-facteurs.component.css']
})
export class GererFacteursComponent implements OnInit {

  // ───── CONFIG ─────
  types: TypeFacteur[] = ['TOPOGRAPHIQUE', 'BIOCLIMATIQUE', 'PROXIMITE'];

  // ───── DATA ─────
  facteurs: FacteurEntity[] = [];
  facteursFiltres: FacteurEntity[] = [];
  isLoading = false;

  // ───── FILTER ─────
  searchTerm = '';
  filtreType: TypeFacteur | '' = '';

  // ───── MODAL FORM (CRUD) ─────
  showFormModal = false;
  isEditing = false;
  formFacteur: Partial<FacteurEntity> = {};
  formError = '';

  // ───── RASTER (AUTOMATION) ─────
  showRasterModal = false;
  rasterFacteurId = 0;
  rasterFacteurNom = '';
  rasterFile: File | null = null;
  rasterFileName = '';
  rasterLoading = false;
  rasterError = '';
  rasterSuccess = false;

  // ───── FEEDBACK ─────
  successMsg = '';
  errorMsg = '';

  // ───── PAGINATION ─────
  page = 1;
  pageSize = 10;
  totalPages = 1;

  constructor(
    private facteurSvc: FacteurService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadFacteurs();
  }

  // ───── LOAD DATA ─────
  loadFacteurs(): void {
    this.isLoading = true;
    this.facteurSvc.getAll().subscribe({
      next: (data) => {
        this.facteurs = data;
        this.appliquerFiltres();
        this.isLoading = false;
      },
      error: () => {
        this.errorMsg = 'Erreur lors du chargement des facteurs';
        this.isLoading = false;
      }
    });
  }

  // ───── FILTER ─────
  appliquerFiltres(): void {
    let result = [...this.facteurs];

    if (this.searchTerm) {
      const q = this.searchTerm.toLowerCase();
      result = result.filter(f =>
        f.nom.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q)
      );
    }

    if (this.filtreType) {
      result = result.filter(f => f.typeFacteur === this.filtreType);
    }

    this.totalPages = Math.max(1, Math.ceil(result.length / this.pageSize));
    this.page = Math.min(this.page, this.totalPages);

    this.facteursFiltres = result.slice(
      (this.page - 1) * this.pageSize,
      this.page * this.pageSize
    );
  }

  onSearch() { this.page = 1; this.appliquerFiltres(); }
  onFilter() { this.page = 1; this.appliquerFiltres(); }

  // ───── PAGINATION ─────
  nextPage() { if (this.page < this.totalPages) this.page++; this.appliquerFiltres(); }
  prevPage() { if (this.page > 1) this.page--; this.appliquerFiltres(); }

  get pagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  // ───── CRUD METHODS ─────
  openAjouter() {
    this.formFacteur = { typeFacteur: 'TOPOGRAPHIQUE' };
    this.isEditing = false;
    this.showFormModal = true;
  }

  openModifier(f: FacteurEntity) {
    this.formFacteur = { ...f };
    this.isEditing = true;
    this.showFormModal = true;
  }

  closeFormModal() {
    this.showFormModal = false;
    this.formError = '';
  }

  soumettre() {
    if (!this.formFacteur.nom || !this.formFacteur.code) {
      this.formError = 'Nom et code obligatoires';
      return;
    }

    const action = this.isEditing
      ? this.facteurSvc.modifier(this.formFacteur.id!, this.formFacteur as FacteurEntity)
      : this.facteurSvc.ajouter(this.formFacteur as FacteurEntity);

    action.subscribe({
      next: () => {
        this.showSuccess(this.isEditing ? 'Facteur modifié' : 'Facteur ajouté');
        this.closeFormModal();
        this.loadFacteurs();
      },
      error: () => this.formError = 'Erreur lors de l\'enregistrement'
    });
  }

  supprimer(f: FacteurEntity) {
    if (!confirm(`Supprimer le facteur ${f.nom} ?`)) return;

    this.facteurSvc.supprimer(f.id!).subscribe({
      next: () => {
        this.showSuccess('Facteur supprimé');
        this.loadFacteurs();
      },
      error: () => this.errorMsg = 'Impossible de supprimer ce facteur'
    });
  }

  // ───── RASTER / AUTOMATION ─────
  openRaster(f: FacteurEntity) {
    this.rasterFacteurId = f.id!;
    this.rasterFacteurNom = f.nom;
    this.rasterSuccess = false;
    this.showRasterModal = true;
  }

  closeRasterModal() {
    this.showRasterModal = false;
    this.rasterFile = null;
    this.rasterFileName = '';
    this.rasterError = '';
    this.rasterSuccess = false;
  }

  onFileSelected(e: any) {
    const file = e.target.files[0];
    if (file && file.name.toLowerCase().endsWith('.tif')) {
      this.rasterFile = file;
      this.rasterFileName = file.name;
      this.rasterError = '';
    } else {
      this.rasterError = 'Veuillez sélectionner un fichier .tif valide';
      this.rasterFile = null;
      this.rasterFileName = '';
    }
  }

  uploadRaster() {
    if (!this.rasterFile) return;

    this.rasterLoading = true;
    this.rasterError = '';

    this.facteurSvc.uploadRaster(this.rasterFacteurId, this.rasterFile).subscribe({
      next: () => {
        this.rasterLoading = false;
        this.rasterSuccess = true;
        this.showSuccess('Raster traité et Dataset mis à jour');
        // On recharge la liste pour voir la date d'import mise à jour
        this.loadFacteurs();
      },
      error: (err) => {
        this.rasterError = 'Erreur lors du traitement : ' + (err.error || 'Serveur injoignable');
        this.rasterLoading = false;
      }
    });
  }

  // ───── UI HELPERS ─────
  getBadgeLabel(type: TypeFacteur): string {
    const labels: any = { 'TOPOGRAPHIQUE': 'TOPO', 'BIOCLIMATIQUE': 'BIO', 'PROXIMITE': 'PROX' };
    return labels[type] || type;
  }

  getBadgeClass(type: TypeFacteur): string {
    const classes: any = { 'TOPOGRAPHIQUE': 'badge-topo', 'BIOCLIMATIQUE': 'badge-bio', 'PROXIMITE': 'badge-prox' };
    return classes[type] || 'badge-default';
  }

  showSuccess(msg: string) {
    this.successMsg = msg;
    setTimeout(() => this.successMsg = '', 3000);
  }

  trackById(_: number, f: FacteurEntity) { return f.id; }


  downloadCSV() {
  this.facteurSvc.downloadDataset().subscribe({
    next: (blob) => {
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'dataset.csv'; // nom du fichier
      a.click();

      window.URL.revokeObjectURL(url);

      this.showSuccess('Téléchargement réussi');
    },
    error: () => {
      this.errorMsg = 'Erreur lors du téléchargement du dataset';
    }
  });
}

isRasterImported(f: FacteurEntity): boolean {
  return !!f.localFilePath && f.localFilePath.trim() !== '';
}
}
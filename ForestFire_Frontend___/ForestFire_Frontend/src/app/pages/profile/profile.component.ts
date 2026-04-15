import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from 'src/app/services/auth.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

interface UserProfile {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  motDePasse?: string;
  adresse?: string;
  telephone?: string;
  roles?: { roleName: string }[];
  photoProfil?: { fileName: string };
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

  private API_URL  = 'http://localhost:8082/user';
  private FILE_URL = 'http://localhost:8082/file';
  private IMG_URL  = 'http://localhost:8082/file/telecharger';

  user: UserProfile = {
    id: 0, nom: '', prenom: '', email: '',
    motDePasse: '', adresse: '', telephone: '', roles: [], photoProfil: undefined
  };

  isEditing      = false;
  isLoading      = false;
  errorMessage   = '';
  successMessage = '';
  currentRole    = '';
  newPassword    = '';
  showPassword   = false;

  // Photo
  photoPreview: string | SafeUrl = '../assets/img/team-1.jpg';
  selectedFile: File | null = null;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    const decoded = this.authService.getUserInfo();
    if (decoded?.roles && decoded.roles.length > 0) {
      this.currentRole = decoded.roles[0];
    }
    this.loadProfile();
  }

  // ─── Charger le profil ────────────────────────────────────────────────────
  loadProfile(): void {
    this.isLoading = true;
    const id = this.authService.getUserId();

    if (!id) {
      this.errorMessage = 'Session expirée, veuillez vous reconnecter.';
      this.isLoading = false;
      return;
    }

    this.http.get<UserProfile>(
      `${this.API_URL}/id_utilisateur/${id}`,
      this.authService.createAuthorization()
    ).subscribe({
      next: (data) => {
        this.user = data;

        if (data.photoProfil?.fileName) {
          this.fetchImage(data.photoProfil.fileName);
        } else {
          this.photoPreview = '../assets/img/team-1.jpg';
        }

        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur loadProfile :', err);
        this.errorMessage = 'Impossible de charger le profil.';
        this.isLoading = false;
      }
    });
  }

  // ─── Télécharger l'image via Blob (pour inclure le Token JWT) ─────────────
  private fetchImage(fileName: string): void {
    this.http.get(`${this.IMG_URL}/${fileName}`, {
      headers: this.authService.createAuthorization().headers,
      responseType: 'blob'
    }).subscribe({
      next: (blob) => {
        const objectUrl = URL.createObjectURL(blob);
        this.photoPreview = this.sanitizer.bypassSecurityTrustUrl(objectUrl);
      },
      error: (err) => {
        console.error('Erreur fetchImage :', err);
        this.photoPreview = '../assets/img/team-1.jpg';
      }
    });
  }

  // ─── Construire les headers multipart (sans Content-Type forcé) ──────────
  // CORRECTION : ne pas forcer Content-Type sur les requêtes FormData
  // Le navigateur définit automatiquement le bon boundary multipart
  private getMultipartHeaders(): HttpHeaders {
    return this.authService.createAuthorization().headers.delete('Content-Type');
  }

  // ─── Activer le mode édition ───────────────────────────────────────────────
  enableEdit(): void {
    this.isEditing      = true;
    this.successMessage = '';
    this.errorMessage   = '';
    this.newPassword    = '';
    this.showPassword   = false;
    this.selectedFile   = null;
  }

  // ─── Annuler ───────────────────────────────────────────────────────────────
  cancelEdit(): void {
    this.isEditing    = false;
    this.newPassword  = '';
    this.showPassword = false;
    this.selectedFile = null;
    this.loadProfile();
  }

  // ─── Toggle mot de passe visible/masqué ───────────────────────────────────
  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  // ─── Sélection photo → preview immédiat ───────────────────────────────────
  onPhotoSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;
    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.photoPreview = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ─── Sauvegarder profil ───────────────────────────────────────────────────
  saveProfile(): void {
    this.isLoading      = true;
    this.errorMessage   = '';
    this.successMessage = '';

    const id = this.authService.getUserId();

    if (!id) {
      this.errorMessage = 'Session expirée, veuillez vous reconnecter.';
      this.isLoading = false;
      return;
    }

    // ✅ CORRECTION 1 : Sauvegarder photoProfil AVANT que this.user soit
    // écrasé par la réponse du PUT /modifier (qui ne renvoie pas toujours photoProfil)
    const existingPhoto = this.user.photoProfil;

    const payload = {
      nom:        this.user.nom,
      prenom:     this.user.prenom,
      email:      this.user.email,
      motDePasse: this.newPassword || '',
      adresse:    this.user.adresse   || null,
      telephone:  this.user.telephone || null,
    };

    this.http.put<UserProfile>(
      `${this.API_URL}/modifier/${id}`,
      payload,
      this.authService.createAuthorization()
    ).subscribe({
      next: (updated) => {
        this.user = updated;

        // ✅ CORRECTION 2 : Restaurer photoProfil si le backend ne le renvoie pas
        // dans la réponse du PUT /modifier (ce qui est le cas fréquemment)
        if (!this.user.photoProfil && existingPhoto) {
          this.user.photoProfil = existingPhoto;
        }

        if (this.selectedFile) {
          this.uploadPhoto(id);
        } else {
          this.finishSave();
        }
      },
      error: (err) => {
        console.error('Erreur saveProfile :', err);
        this.errorMessage = err?.error || 'Erreur lors de la mise à jour.';
        this.isLoading = false;
      }
    });
  }

  // ─── Upload / Mise à jour photo ───────────────────────────────────────────
  private uploadPhoto(userId: number): void {
    const formData = new FormData();
    formData.append('file', this.selectedFile!);
    formData.append('userId', userId.toString());

    // ✅ CORRECTION 3 : Utiliser getMultipartHeaders() au lieu de
    // createAuthorization() pour ne pas forcer Content-Type: application/json
    // sur une requête multipart/form-data (cela casse le boundary)
    const headers = this.getMultipartHeaders();

    if (this.user.photoProfil?.fileName) {
      // ── Modifier la photo existante (PUT) ──────────────────────────────
      const oldFileName = this.user.photoProfil.fileName;

      this.http.put(
        `${this.FILE_URL}/modifier/${oldFileName}`,
        formData,
        { headers }
      ).subscribe({
        next: () => {
          this.loadProfile();
          this.finishSave();
        },
        error: (err) => {
          console.error('Erreur update photo :', err);
          this.errorMessage = 'Erreur lors de la modification de la photo.';
          this.isLoading = false;
        }
      });

    } else {
      // ── Ajouter une nouvelle photo (POST) ──────────────────────────────
      formData.append('name', `photo_${userId}`);

      this.http.post(
        `${this.FILE_URL}/ajouter`,
        formData,
        { headers }
      ).subscribe({
        next: () => {
          this.loadProfile();
          this.finishSave();
        },
        error: (err) => {
          console.error('Erreur upload photo :', err);
          this.errorMessage = "Erreur lors de l'ajout de la photo.";
          this.isLoading = false;
        }
      });
    }
  }

  // ─── Finaliser la sauvegarde ──────────────────────────────────────────────
  private finishSave(): void {
    this.isEditing      = false;
    this.isLoading      = false;
    this.newPassword    = '';
    this.showPassword   = false;
    this.selectedFile   = null;
    this.successMessage = 'Profil mis à jour avec succès !';

    setTimeout(() => this.successMessage = '', 3000);
  }

  get roleName(): string {
    return this.currentRole || 'Utilisateur';
  }
}
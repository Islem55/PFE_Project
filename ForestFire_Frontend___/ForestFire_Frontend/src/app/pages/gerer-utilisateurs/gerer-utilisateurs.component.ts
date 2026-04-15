
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { User, RoleName } from 'src/app/model/user.model';
import { UsersService } from 'src/app/services/users.service';

@Component({
 selector: 'app-gerer-utilisateurs',
  templateUrl: './gerer-utilisateurs.component.html',
  styleUrls: ['./gerer-utilisateurs.component.css']
})
export class GererUtilisateursComponent implements OnInit {

  users: User[] = [];
  message = '';
  error   = '';

  isModalOpen       = false;
  isModalOpene      = false;
  isDeleteModalOpen = false;

  deleteTargetId: number | null = null;

  roles = ['ADMINISTRATEUR', 'FORESTIER', 'GESTIONNAIRE', 'VISITEUR'];

  // ── Filtres ──
  activeRole  = 'all';
  activeRange = 'all';
  activeSort  = 'nom';

  userForm: FormGroup;
  editForm: FormGroup;
  editUserId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private usersService: UsersService,
  ) {
    this.userForm = this.fb.group({
      nom:        ['', Validators.required],
      prenom:     ['', Validators.required],
      email:      ['', [Validators.required, Validators.pattern('^[A-Za-z0-9+_.-]+@gmail\\.com$')]],
      motDePasse: ['', [Validators.required, Validators.minLength(6)]],
      adresse:    [''],
      telephone:  [''],
      role:       ['', Validators.required],
    });

    this.editForm = this.fb.group({
      nom:        ['', Validators.required],
      prenom:     ['', Validators.required],
      email:      ['', [Validators.required, Validators.pattern('^[A-Za-z0-9+_.-]+@gmail\\.com$')]],
      motDePasse: ['', [Validators.minLength(6)]],
      adresse:    [''],
      telephone:  [''],
      role:       [''],
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.usersService.getAllUser().subscribe({
      next: (data) => this.users = data,
      error: ()    => this.error = 'Erreur lors du chargement des utilisateurs.'
    });
  }

  // ── Getter filteredUsers (utilisé dans le template) ──
  get filteredUsers(): User[] {
    let list = [...this.users];

    if (this.activeRole !== 'all')
      list = list.filter(u => u.role?.roleName === this.activeRole);

   if (this.activeSort === 'nom')
  list.sort((a, b) => a.nom.localeCompare(b.nom));
else if (this.activeSort === 'nom-desc')
  list.sort((a, b) => b.nom.localeCompare(a.nom));
else if (this.activeSort === 'date')
  list.sort((a, b) => new Date(a.dateDeCreation ?? '').getTime() - new Date(b.dateDeCreation ?? '').getTime());
else if (this.activeSort === 'date-desc')
  list.sort((a, b) => new Date(b.dateDeCreation ?? '').getTime() - new Date(a.dateDeCreation ?? '').getTime());

    if (this.activeRange === '5')     return list.slice(0, 5);
    if (this.activeRange === '10')    return list.slice(0, 10);
    if (this.activeRange === 'last5') return list.slice(-5);
    if (this.activeRange === 'last10')return list.slice(-10);
    return list;
  }

  countByRole(role: string): number {
    return this.users.filter(u => u.role?.roleName === role).length;
  }

  // ══════════ AJOUT ══════════
  openModal(): void {
    this.userForm.reset();
    this.isModalOpen = true;
  }
  closeModal(): void { this.isModalOpen = false; }

  onSubmit(): void {
    if (this.userForm.invalid) return;
    const val = this.userForm.value;
    const user: User = {
      nom:        val.nom,
      prenom:     val.prenom,
      email:      val.email,
      motDePasse: val.motDePasse,
      adresse:    val.adresse  || null,
      telephone:  val.telephone ? Number(val.telephone) : null,
    };
    this.usersService.addUserWithRole(user, val.role).subscribe({
      next: () => {
        this.message = 'Utilisateur ajouté avec succès.';
        this.error   = '';
        this.closeModal();
        this.loadUsers();
        setTimeout(() => this.message = '', 3000);
      },
      error: (err) => {
        this.error   = err?.error || 'Erreur lors de l\'ajout.';
        this.message = '';
      }
    });
  }

  // ══════════ MODIFICATION ══════════
  openModale(u: User): void {
    this.editUserId = u.id ?? null;
    this.editForm.patchValue({
      nom:        u.nom,
      prenom:     u.prenom,
      email:      u.email,
      motDePasse: '',
      adresse:    u.adresse   ?? '',
      telephone:  u.telephone ?? '',
      role:       u.role?.roleName ?? '',
    });
    this.isModalOpene = true;
  }
  closeModale(): void { this.isModalOpene = false; this.editUserId = null; }

  onSubmite(): void {
    if (this.editForm.invalid || !this.editUserId) return;
    const val = this.editForm.value;
    const user: User = {
      nom:        val.nom,
      prenom:     val.prenom,
      email:      val.email,
      motDePasse: val.motDePasse || '',
      adresse:    val.adresse   || null,
      telephone:  val.telephone ? Number(val.telephone) : null,
      role:       val.role ? { roleName: val.role } : undefined,
    };
    this.usersService.updateUser(this.editUserId, user).subscribe({
      next: () => {
        this.message = 'Utilisateur modifié avec succès.';
        this.error   = '';
        this.closeModale();
        this.loadUsers();
        setTimeout(() => this.message = '', 3000);
      },
      error: (err) => {
        this.error   = err?.error || 'Erreur lors de la modification.';
        this.message = '';
      }
    });
  }

  // ══════════ SUPPRESSION (avec modal de confirmation) ══════════
  confirmDelete(id: number): void {
    this.deleteTargetId   = id;
    this.isDeleteModalOpen = true;
  }
  cancelDelete(): void {
    this.deleteTargetId   = null;
    this.isDeleteModalOpen = false;
  }
  executeDelete(): void {
    if (!this.deleteTargetId) return;
    this.usersService.deleteUser(this.deleteTargetId).subscribe({
      next: () => {
        this.message = 'Utilisateur supprimé.';
        this.loadUsers();
        setTimeout(() => this.message = '', 3000);
      },
      error: () => this.error = 'Erreur lors de la suppression.'
    });
    this.cancelDelete();
  }

  // ══════════ PHOTO ══════════
  getPhotoUrl(user: User): string {
    if (user.photoProfil?.fileName)
      return `http://localhost:8082/file/rechercher/${user.photoProfil.fileName}`;
    return 'assets/img/default-avatar.png';
  }
  onImgError(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  toggleSidebar(): void {
  document.body.classList.toggle('sidebar-open');
}


}
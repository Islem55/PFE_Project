import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {

  isCollapsed: boolean = false;
  isMobileMenuOpen: boolean = false;

  currentUserRole: string = '';

  menuItems = [
    { title: 'Accueil', icon: 'ni-shop', link: '/acceuil', roles: ['ADMINISTRATEUR', 'FORESTIER','GESTIONNAIRE'] },
    { title: 'Gestion des utilisateur', icon: 'ni-settings-gear-65', link: '/gererUtilisateur', roles: ['ADMINISTRATEUR', 'GESTIONNAIRE'] },
    { title: 'Gestion des Zones', icon: 'ni-settings-gear-65', link: '/gestion_zone', roles: ['ADMINISTRATEUR', 'GESTIONNAIRE'] },
    { title: 'Gérer Affectations', icon: 'ni-settings-gear-65', link: '/affectation', roles: ['ADMINISTRATEUR','GESTIONNAIRE'] },
    { title: 'Profil', icon: 'ni-single-02', link: '/profile', roles: ['ADMINISTRATEUR', 'FORESTIER','GESTIONNAIRE'] },
    { title: 'Affectation secteur', icon: 'ni-settings-gear-65', link: '/gestion_secteurs', roles: ['ADMINISTRATEUR', 'GESTIONNAIRE'] },
    { title: 'Affectaion Zones', icon: 'ni-settings-gear-65', link: '/gestion_zones', roles: ['ADMINISTRATEUR', 'GESTIONNAIRE'] },
    { title: 'Historique incendie', icon: 'ni-circle-08', link: '/tables', roles: ['ADMINISTRATEUR','GESTIONNAIRE'] },

    { title: 'Gérer Secteurs', icon: 'ni-map-big', link: '/secteur', roles: ['ADMINISTRATEUR'] },
    { title: 'Gérer Facteurs', icon: 'ni-settings-gear-65', link: '/gerer-facteurs', roles: ['ADMINISTRATEUR','GESTIONNAIRE'] },
    { title: 'Gérer Incendies', icon: 'ni-settings-gear-65', link: '/gerer_incendie', roles: ['FORESTIER', 'ADMINISTRATEUR','GESTIONNAIRE'] },
    { title: 'Forestier Actions', icon: 'ni-settings-gear-65', link: '/forestier-actions', roles: ['FORESTIER', 'ADMINISTRATEUR','GESTIONNAIRE'] },
     { title: 'Tableau de bord', icon: 'ni-chart-bar-32', link: '/dashboard', roles: ['ADMINISTRATEUR'] },

  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    // récupération du rôle depuis stockage
    const role = localStorage.getItem('role');
    if (role) {
      this.currentUserRole = role;
    }
  }

  // filtrage
  get filteredMenu() {
    return this.menuItems.filter(item =>
      item.roles.includes(this.currentUserRole)
    );
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  logout() {
    localStorage.removeItem('role');
    this.router.navigate(['/login']);
  }
}
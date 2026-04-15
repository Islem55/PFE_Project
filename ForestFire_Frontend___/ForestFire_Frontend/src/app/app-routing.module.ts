import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AcceuilComponent} from './Acceuil/Acceuil.component';
import {DashboardComponent} from './dashboard/dashboard.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { TablesComponent } from './pages/tables/tables.component';
import { SecteurComponent } from './pages/secteur/secteur.component';
import { CreeCompteComponent } from './cree-compte/cree-compte.component';
import { AffectationComponent } from './pages/affectation/affectation.component';
import { AdminMapComponent } from './maps/admin-map/admin-map.component';
import { GererFacteursComponent } from './gerer-facteurs/gerer-facteurs.component';
import { GererIncendieComponent } from './gerer-incendie/gerer-incendie.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { Footer2Component } from './footer/footer2/footer2.component';
import { UnauthorizedComponent } from './pages/unauthorized/unauthorized.component';
import { authGuardadmin, authGuardforestier, authGuardgestionnaire } from './services/auth.guard';
import { ForestierActionsComponent } from './pages/forestier-actions/forestier-actions.component';
import { GestionSecteursComponent } from './pages/gestion-secteurs/gestion-secteurs.component';
import { GestionZonesComponent } from './pages/gestion-zones/gestion-zones.component';
import { GererUtilisateursComponent } from './pages/gerer-utilisateurs/gerer-utilisateurs.component';
import { ZoneComponent } from './pages/zone/zone.component';
const routes: Routes = [
  {path:'acceuil',component:AcceuilComponent},
  {path:'', redirectTo:'acceuil', pathMatch:'full'},// pathMatch: 'full'  se fait ssi l'URL est exactement vide ('').
  {path:'dashboard',component:DashboardComponent},
  {path:'profile',component:ProfileComponent },
  {path:'secteur',component:SecteurComponent },
  {path:'tables',component:TablesComponent ,canActivate:[authGuardadmin]},
  {path:'cree-compte',component:CreeCompteComponent},
  {path:'affectation',component:AffectationComponent  },
  {path:'map_admin',component:AdminMapComponent },
  {path:'gerer-facteurs',component:GererFacteursComponent },
  {path:'gerer_incendie',component:GererIncendieComponent },
  {path:'header',component:HeaderComponent},
  {path:'footer',component:FooterComponent},
  {path:'unauthorized',component:UnauthorizedComponent},
  {path:'footer2',component:Footer2Component},
  {path:'gestion_secteurs',component:GestionSecteursComponent},
  {path:'gestion_zones',component:GestionZonesComponent},

  {path:'gererUtilisateur', component:GererUtilisateursComponent},
  {path:'gestion_zone',component:ZoneComponent},

  {path:'forestier-actions',component:ForestierActionsComponent },


  {path:'**', redirectTo:'acceuil'} ,// redirige vers 'acceuil' pour toute URL non définie

  


];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms'; 
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { AcceuilComponent } from './Acceuil/Acceuil.component';
import { SeConnecterComponent } from './se-connecter/se-connecter.component';
import { CreeCompteComponent } from './cree-compte/cree-compte.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { TablesComponent } from './pages/tables/tables.component';
import { SidebarComponent } from './pages/sidebar/sidebar.component';
import { Footer2Component } from './footer/footer2/footer2.component';
import { AffectationComponent } from './pages/affectation/affectation.component';
import { SecteurComponent } from './pages/secteur/secteur.component';
import { FormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { AdminMapComponent } from './maps/admin-map/admin-map.component';
import { SecteurMapComponent } from './maps/secteur-map/secteur-map.component';
import { GererFacteursComponent } from './gerer-facteurs/gerer-facteurs.component';
import { GererIncendieComponent } from './gerer-incendie/gerer-incendie.component';
import { UnauthorizedComponent } from './pages/unauthorized/unauthorized.component';
import { ForestierActionsComponent } from './pages/forestier-actions/forestier-actions.component';
import { GestionSecteursComponent } from './pages/gestion-secteurs/gestion-secteurs.component';
import { GestionZonesComponent } from './pages/gestion-zones/gestion-zones.component';
import { GererUtilisateursComponent } from './pages/gerer-utilisateurs/gerer-utilisateurs.component';
import { ZoneComponent } from './pages/zone/zone.component';


@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
    AcceuilComponent,
    SeConnecterComponent,
    CreeCompteComponent,
    DashboardComponent,
    ProfileComponent,
    TablesComponent,
    SidebarComponent,
    Footer2Component,
    AffectationComponent,
    SecteurComponent,
    AdminMapComponent,
    SecteurMapComponent,
    GererFacteursComponent,
    GererIncendieComponent,
    UnauthorizedComponent,
    ForestierActionsComponent,
    GestionSecteursComponent,
    GestionZonesComponent,
    GererUtilisateursComponent,
    ZoneComponent,
    
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    RouterModule,
    FormsModule,
    BrowserAnimationsModule,
    HttpClientModule,
    ReactiveFormsModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }

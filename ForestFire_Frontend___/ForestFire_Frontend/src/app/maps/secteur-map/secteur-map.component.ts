import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-secteur-map',
  templateUrl: './secteur-map.component.html',
  styleUrls: ['./secteur-map.component.css']
})
export class SecteurMapComponent implements OnInit{



  mapUrl: SafeResourceUrl;
  isLoading: boolean = true;

  constructor(private sanitizer: DomSanitizer) {
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl('assets/secteur_map/index.html');
  }

  ngOnInit(): void {}

  onMapLoaded(): void {
    // Petit délai pour laisser Leaflet finir son rendu interne
    setTimeout(() => {
      this.isLoading = false;
    }, 800);
  }
}

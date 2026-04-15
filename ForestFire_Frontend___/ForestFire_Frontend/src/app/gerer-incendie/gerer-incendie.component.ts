import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IncendieService } from 'src/app/services/incendie.service';
import { IncendieDeclarationDTO } from 'src/app/model/incendie.model';

declare var L: any;
declare var Autolinker: any;
declare var json_limitetunisielimite_tunisie_1: any;
declare var json_Delegation_2: any;

@Component({
  selector: 'app-gerer-incendie',
  templateUrl: './gerer-incendie.component.html',
  styleUrls: ['./gerer-incendie.component.css']
})
export class GererIncendieComponent implements OnInit, AfterViewInit, OnDestroy {

  private map: any;
  private fireMarker: any = null;

  declarationForm!: FormGroup;
  message = '';
  error = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private incendieService: IncendieService
  ) {}

  ngOnInit(): void {
    this.declarationForm = this.fb.group({
      latitude:    [null, Validators.required],
      longitude:   [null, Validators.required],
      gouvernorat: ['', Validators.required],
      hrDet:       ['', Validators.required],
      dtDet:       [new Date().toISOString().split('T')[0], Validators.required]
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initMap(), 100);
  }

  private initMap(): void {

    this.map = L.map('map', {
      zoomControl: false,
      maxZoom: 28,
      minZoom: 1
    });

    L.control.zoom({ position: 'topleft' }).addTo(this.map);

    const layer = L.tileLayer(
      'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
    ).addTo(this.map);

    const boundsGroup = new L.featureGroup([
      L.geoJson(json_limitetunisielimite_tunisie_1),
      L.geoJson(json_Delegation_2)
    ]);

    this.map.fitBounds(boundsGroup.getBounds());

    const fireIcon = L.divIcon({
      html: '🔥',
      className: '',
      iconSize: [30, 30]
    });

    this.map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;

      this.declarationForm.patchValue({
        latitude: lat,
        longitude: lng
      });

      if (this.fireMarker) {
        this.fireMarker.setLatLng(e.latlng);
      } else {
        this.fireMarker = L.marker(e.latlng, {
          icon: fireIcon,
          draggable: true
        }).addTo(this.map);

        this.fireMarker.on('dragend', (ev: any) => {
          const pos = ev.target.getLatLng();
          this.declarationForm.patchValue({
            latitude: pos.lat,
            longitude: pos.lng
          });
          this.fetchGouvernorat(pos.lat, pos.lng);
        });
      }

      this.fetchGouvernorat(lat, lng);
    });
  }

  // ── Reverse geocoding ──
  fetchGouvernorat(lat: number, lng: number): void {
    this.incendieService.getGouvernorat(lat, lng).subscribe({
      next: (gov) => this.declarationForm.patchValue({ gouvernorat: gov }),
      error: () => {}
    });
  }

  // ── SUBMIT ──
  onSubmit(): void {

    if (this.declarationForm.invalid) {
      this.error = 'Veuillez remplir tous les champs.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.message = '';

    const f = this.declarationForm.value;

 const dto: IncendieDeclarationDTO = {
  latitude: f.latitude,
  longitude: f.longitude,
  admlvl1: f.gouvernorat,   // ✅ correction ici
  hrDet: f.hrDet,
  dtDet: f.dtDet
};

    this.incendieService.declarerIncendie(dto).subscribe({
      next: () => {
        this.message = '✅ Incendie déclaré avec succès';
        this.loading = false;

        this.declarationForm.reset({
          dtDet: new Date().toISOString().split('T')[0]
        });

        if (this.fireMarker) {
          this.map.removeLayer(this.fireMarker);
          this.fireMarker = null;
        }
      },
      error: () => {
        this.error = 'Erreur lors de l\'envoi';
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.map) this.map.remove();
  }
}
import { Component, OnInit } from '@angular/core';
import { IncendieService } from 'src/app/services/incendie.service';
import { IncendieGeoJSONDTO } from 'src/app/model/incendie.model';

// ✅ Chart.js
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-tables',
  templateUrl: './tables.component.html',
  styleUrls: ['./tables.component.css']
})
export class TablesComponent implements OnInit {

  incendies: any[] = [];
  filteredIncendies: any[] = [];
  error: string = '';

  // 🔍 filtres
  searchText: string = '';
  selectedGov: string = '';
  minSurface: number | null = null;
  dateDebut: string = '';

  // 📄 Pagination
  currentPage: number = 1;
  itemsPerPage: number = 15;

  // 📍 Liste gouvernorats
  gouvernorats: string[] = [
    'Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès',
    'Gafsa', 'Jendouba', 'Kairouan', 'Kasserine', 'Kébili',
    'Le Kef', 'Mahdia', 'La Manouba', 'Médenine', 'Monastir',
    'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse',
    'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'
  ];

  constructor(private incendieService: IncendieService) {}
  get totalPages(): number {
    return Math.ceil(this.filteredIncendies.length / this.itemsPerPage);
  }
  // ✅ pagination data
  get paginatedIncendies() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredIncendies.slice(start, start + this.itemsPerPage);
  }

  ngOnInit(): void {
    this.loadHistorique();
  }

  // 🔄 Charger données
  loadHistorique() {
    this.incendieService.getHistorique().subscribe({
      next: (data: IncendieGeoJSONDTO[]) => {

        this.incendies = data.map(i => ({
          id: i.properties.id,
          latitude: i.properties.latitude,
          longitude: i.properties.longitude,

          date: i.properties.initialDate,
          gouvernorat: i.properties.admlvl1,
          delegation: i.properties.admlvl2,

          surface: i.properties.areaHa
        }));

        this.filteredIncendies = this.incendies;

        // ✅ Charts après chargement
        setTimeout(() => {
          this.createCharts();
        }, 100);

      },
      error: () => {
        this.error = "Erreur lors du chargement";
      }
    });
  }

  // 🔍 FILTRAGE
  applyFilter() {

    this.currentPage = 1;

    this.filteredIncendies = this.incendies.filter(i => {

      const matchSearch =
        !this.searchText ||
        i.gouvernorat?.toLowerCase().includes(this.searchText.toLowerCase());

      const matchGov =
        !this.selectedGov || i.gouvernorat === this.selectedGov;

      const matchSurface =
        !this.minSurface || (i.surface ?? 0) >= this.minSurface;

      const matchDate =
        !this.dateDebut ||
        (i.date && new Date(i.date.replace(' ', 'T')) >= new Date(this.dateDebut));

      return matchSearch && matchGov && matchSurface && matchDate;
    });

    // 🔄 refresh charts
    setTimeout(() => {
      this.createCharts();
    }, 100);
  }

  // =========================
  // 📊 CHARTS
  // =========================

  createCharts() {
    this.createBarChart();
    this.createLineChart();
    this.createPieChart();
  }

  // 🔥 incendies par gouvernorat
  createBarChart() {
    const counts: any = {};

    this.filteredIncendies.forEach(i => {
      counts[i.gouvernorat] = (counts[i.gouvernorat] || 0) + 1;
    });

    new Chart('barChart', {
      type: 'bar',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          label: 'Nombre d’incendies',
          data: Object.values(counts)
        }]
      }
    });
  }

  // 📈 incendies par mois
  createLineChart() {
    const counts: any = {};

    this.filteredIncendies.forEach(i => {
      if (!i.date) return;

      const date = new Date(i.date.replace(' ', 'T'));
      const key = date.getFullYear() + '-' + (date.getMonth() + 1);

      counts[key] = (counts[key] || 0) + 1;
    });

    new Chart('lineChart', {
      type: 'line',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          label: 'Incendies par mois',
          data: Object.values(counts),
          tension: 0.3
        }]
      }
    });
  }

  // 🥧 surface totale
  createPieChart() {
    const surfaces: any = {};

    this.filteredIncendies.forEach(i => {
      surfaces[i.gouvernorat] =
        (surfaces[i.gouvernorat] || 0) + (i.surface || 0);
    });

    new Chart('pieChart', {
      type: 'pie',
      data: {
        labels: Object.keys(surfaces),
        datasets: [{
          data: Object.values(surfaces)
        }]
      }
    });
  }

  // ⬅➡ pagination simple
  nextPage() {
    if ((this.currentPage * this.itemsPerPage) < this.filteredIncendies.length) {
      this.currentPage++;
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

}
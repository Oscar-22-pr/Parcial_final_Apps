import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonList,
  IonItem,
  IonLabel,
  IonAvatar,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';
import { DataService, Digimon } from '../services/data.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonAvatar,
    IonSpinner,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class HomePage implements OnInit, OnDestroy {
  digimons: Digimon[] = [];
  filteredDigimons: Digimon[] = [];
  isLoading: boolean = false;
  searchTerm: string = '';
  private destroy$ = new Subject<void>();

  constructor(
    private dataService: DataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDigimons();

    // Suscribirse al estado de carga
    this.dataService.isLoading$
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        this.isLoading = loading;
      });
  }

  /**
   * Carga la lista de Digimons desde el servicio
   */
  loadDigimons(): void {
    this.dataService.isLoading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {});

    this.dataService
      .getDigimons()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Digimon[]) => {
          this.digimons = data;
          this.filteredDigimons = data;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading digimons:', error);
          this.isLoading = false;
        },
      });
  }

  /**
   * Filtra la lista de Digimons según el término de búsqueda
   */
  onSearchChange(event: any): void {
    this.searchTerm = event.detail.value.toLowerCase();

    if (this.searchTerm.trim() === '') {
      this.filteredDigimons = this.digimons;
    } else {
      this.filteredDigimons = this.digimons.filter((digimon) =>
        digimon.name.toLowerCase().includes(this.searchTerm)
      );
    }
  }

  /**
   * Navega hacia la página de detalle del Digimon
   */
  goToDetail(digimon: Digimon): void {
    this.router.navigate(['/detail', digimon.name]);
  }

  /**
   * Maneja el evento de Pull-to-Refresh
   */
  onRefresh(event: any): void {
    this.loadDigimons();
    setTimeout(() => {
      event.detail.complete();
    }, 1500);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

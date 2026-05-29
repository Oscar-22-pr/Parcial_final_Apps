import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonButton,
  IonBackButton,
  IonButtons,
  IonSpinner,
} from '@ionic/angular/standalone';
import { DataService, Digimon } from '../services/data.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  imports: [
    CommonModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonButton,
    IonBackButton,
    IonButtons,
    IonSpinner,
  ],
})
export class DetailPage implements OnInit, OnDestroy {
  digimon: Digimon | null = null;
  digimonName: string = '';
  isLoading: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private dataService: DataService
  ) {}

  ngOnInit(): void {
    // Obtener el parámetro de ruta (nombre del Digimon)
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.digimonName = params['name'];
      this.loadDigimonDetail();
    });
  }

  /**
   * Carga los detalles del Digimon seleccionado
   */
  loadDigimonDetail(): void {
    if (!this.digimonName) return;

    this.isLoading = true;

    this.dataService
      .getDigimons()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (digimons: Digimon[]) => {
          // Buscar el Digimon por nombre
          this.digimon =
            digimons.find(
              (d) => d.name.toLowerCase() === this.digimonName.toLowerCase()
            ) || null;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading digimon detail:', error);
          this.isLoading = false;
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

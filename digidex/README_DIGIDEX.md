# DigiDex - Aplicación Móvil Ionic/Angular

## Descripción General
DigiDex es una aplicación móvil desarrollada con Ionic y Angular que consume la API pública de Digimon (https://digimon-api.vercel.app/api/digimon) para mostrar un catálogo de Digimons con funcionalidad de búsqueda y vista de detalles.

## Estructura del Proyecto

```
digidex/
├── src/
│   ├── app/
│   │   ├── services/
│   │   │   └── data.service.ts          # Servicio de HTTP y estado
│   │   ├── home/
│   │   │   ├── home.page.ts             # Componente Home (lista + búsqueda)
│   │   │   ├── home.page.html           # Template Home
│   │   │   └── home.page.scss           # Estilos Home
│   │   ├── detail/
│   │   │   ├── detail.page.ts           # Componente Detail
│   │   │   ├── detail.page.html         # Template Detail
│   │   │   └── detail.page.scss         # Estilos Detail
│   │   ├── app.routes.ts                # Configuración de rutas
│   │   ├── app.component.ts             # Componente raíz
│   │   └── app.component.html           # Template raíz
│   ├── main.ts                           # Punto de entrada con provideHttpClient()
│   └── ...otros archivos
├── package.json                          # Dependencias
├── angular.json                          # Configuración Angular
├── ionic.config.json                     # Configuración Ionic
└── capacitor.config.ts                   # Configuración Capacitor
```

## Módulos Implementados

### Módulo A: Configuración Inicial y Capa de Datos
- ✅ Proyecto creado con: `ionic start digidex blank --type=angular`
- ✅ HttpClient configurado en `main.ts` con `provideHttpClient()`
- ✅ Servicio `DataService` con:
  - Método `getDigimons()` que consume la API
  - Observable `isLoading$` para control de estado asíncrono
  - Interfaz `Digimon` tipada

### Módulo B: Interfaz Principal y Buscador
- ✅ HomePage lista Digimons con componentes Ionic:
  - `ion-list` con `ion-item` para cada Digimon
  - `ion-avatar` con imagen del personaje
  - Título: nombre completo
  - Subtítulo: nivel del Digimon
- ✅ `ion-searchbar` en la parte superior con filtrado en tiempo real
- ✅ `ion-spinner` mientras cargan los datos
- ✅ Manejo de errores y estados vacíos

### Módulo C: Navegación y Vista de Detalle
- ✅ DetailPage independiente
- ✅ Rutas configuradas: `/detail/:name`
- ✅ Navegación pasando parámetro al hacer click en un item
- ✅ ActivatedRoute para recuperar parámetro
- ✅ `ion-card` con:
  - Imagen estilizada con gradiente
  - Nombre con tipografía grande
  - Nivel/información del Digimon
  - `ion-back-button` para retornar

### Módulo D: Experiencia de Usuario Avanzada
- ✅ `ion-refresher` con Pull-to-Refresh
- ✅ Gesto de deslizamiento vertical hacia abajo
- ✅ Recarga de datos y cierre automático del refrescador

## Archivo: main.ts (Configuración Inicial con HttpClient)

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(),
  ],
});
```

## Archivo: app.routes.ts (Configuración de Rutas)

```typescript
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'detail/:name',
    loadComponent: () => import('./detail/detail.page').then((m) => m.DetailPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
```

## Archivo: services/data.service.ts

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Digimon {
  name: string;
  img: string;
  level: string;
}

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private apiUrl = 'https://digimon-api.vercel.app/api/digimon';
  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Obtiene la lista completa de Digimons desde la API
   * @returns Observable con el arreglo de Digimons
   */
  getDigimons(): Observable<Digimon[]> {
    this.isLoadingSubject.next(true);
    return this.http.get<Digimon[]>(this.apiUrl).pipe(
      tap(() => {
        this.isLoadingSubject.next(false);
      })
    );
  }

  /**
   * Obtiene el estado actual de carga
   */
  getIsLoading(): boolean {
    return this.isLoadingSubject.value;
  }

  /**
   * Actualiza manualmente el estado de carga
   */
  setIsLoading(loading: boolean): void {
    this.isLoadingSubject.next(loading);
  }
}
```

## Archivo: home/home.page.ts

```typescript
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
  IonButton,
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
    IonButton,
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
```

## Archivo: home/home.page.html

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-title>DigiDex</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <ion-refresher slot="fixed" (ionRefresh)="onRefresh($event)">
    <ion-refresher-content></ion-refresher-content>
  </ion-refresher>

  <ion-header collapse="condense">
    <ion-toolbar>
      <ion-title size="large">DigiDex</ion-title>
    </ion-toolbar>
  </ion-header>

  <!-- Buscador -->
  <ion-searchbar
    placeholder="Buscar Digimon..."
    (ionInput)="onSearchChange($event)"
    showCancelButton="focus"
  ></ion-searchbar>

  <!-- Loading Spinner -->
  <div class="loading-container" *ngIf="isLoading">
    <ion-spinner name="circular"></ion-spinner>
    <p>Cargando Digimons...</p>
  </div>

  <!-- Lista de Digimons -->
  <ion-list *ngIf="!isLoading && filteredDigimons.length > 0">
    <ion-item *ngFor="let digimon of filteredDigimons" (click)="goToDetail(digimon)" button>
      <ion-avatar slot="start">
        <img [src]="digimon.img" [alt]="digimon.name" />
      </ion-avatar>
      <ion-label>
        <h2 class="digimon-name">{{ digimon.name }}</h2>
        <p class="digimon-level">Nivel: {{ digimon.level }}</p>
      </ion-label>
    </ion-item>
  </ion-list>

  <!-- Mensaje cuando no hay resultados -->
  <div class="no-results" *ngIf="!isLoading && filteredDigimons.length === 0">
    <p *ngIf="searchTerm">No se encontraron Digimons que coincidan con "{{ searchTerm }}"</p>
    <p *ngIf="!searchTerm">No hay Digimons disponibles</p>
  </div>
</ion-content>
```

## Archivo: detail/detail.page.ts

```typescript
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonLabel,
  IonButton,
  IonBackButton,
  IonButtons,
  IonIcon,
  IonSpinner,
} from '@ionic/angular/standalone';
import { DataService, Digimon } from '../services/data.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { arrowBack } from 'ionicons/icons';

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
    IonCardHeader,
    IonCardContent,
    IonLabel,
    IonButton,
    IonBackButton,
    IonButtons,
    IonIcon,
    IonSpinner,
  ],
})
export class DetailPage implements OnInit, OnDestroy {
  digimon: Digimon | null = null;
  digimonName: string = '';
  isLoading: boolean = false;
  private destroy$ = new Subject<void>();
  arrowBackIcon = arrowBack;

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
```

## Archivo: detail/detail.page.html

```html
<ion-header [translucent]="true">
  <ion-toolbar>
    <ion-buttons slot="start">
      <ion-back-button defaultHref="/home"></ion-back-button>
    </ion-buttons>
    <ion-title>Detalles</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
  <ion-header collapse="condense">
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-back-button defaultHref="/home"></ion-back-button>
      </ion-buttons>
      <ion-title size="large">Detalles del Digimon</ion-title>
    </ion-toolbar>
  </ion-header>

  <!-- Loading State -->
  <div class="loading-container" *ngIf="isLoading">
    <ion-spinner name="circular"></ion-spinner>
    <p>Cargando detalles...</p>
  </div>

  <!-- Digimon Card -->
  <div class="detail-container" *ngIf="!isLoading && digimon">
    <ion-card>
      <ion-card-content>
        <div class="digimon-image-container">
          <img [src]="digimon.img" [alt]="digimon.name" class="digimon-image" />
        </div>

        <h1 class="digimon-name-detail">{{ digimon.name }}</h1>

        <div class="digimon-info">
          <div class="info-item">
            <span class="info-label">Nivel:</span>
            <span class="info-value">{{ digimon.level }}</span>
          </div>
        </div>

        <ion-button expand="block" fill="solid" color="primary" routerLink="/home">
          Volver
        </ion-button>
      </ion-card-content>
    </ion-card>
  </div>

  <!-- Not Found State -->
  <div class="not-found" *ngIf="!isLoading && !digimon">
    <p>No se encontró el Digimon solicitado</p>
    <ion-button [routerLink]="['/home']" fill="outline"> Volver a Inicio</ion-button>
  </div>
</ion-content>
```

## Estilos

### home/home.page.scss
- Loading container centrado
- Nombres de Digimon estilizados
- Avatares con bordes redondeados
- Estilos para lista vacía

### detail/detail.page.scss
- Tarjeta con sombra y bordes redondeados
- Gradiente de fondo en contenedor de imagen
- Tipografía destacada para nombre
- Layout responsive

## Instrucciones de Ejecución

### 1. Navegar al proyecto
```bash
cd "c:\Users\OSCARJULIANPEREZQUIÑ\Practicas_A\parcial_final\digidex"
```

### 2. Ejecutar en navegador (desarrollo)
```bash
ionic serve
```
Abre http://localhost:8100 en el navegador

### 3. Compilar para producción
```bash
ionic build
```

### 4. Agregar plataforma nativa (iOS/Android)
```bash
ionic capacitor add android
# o
ionic capacitor add ios
```

### 5. Compilar y ejecutar en emulador
```bash
ionic capacitor build android
ionic capacitor run android
```

## Características Implementadas

✅ Componentes Standalone de Angular
✅ Tipado estricto (TypeScript)
✅ Observables y Subjects para manejo reactivo
✅ HttpClient para consumo de API
✅ Componentes nativos de Ionic
✅ Búsqueda en tiempo real
✅ Pull-to-Refresh
✅ Navegación con parámetros
✅ Manejo de estados de carga
✅ Gestión de memoria con takeUntil
✅ Interfaz responsive
✅ Estilos profesionales

## Dependencias Principales

- @angular/common
- @angular/router
- @angular/forms
- @ionic/angular/standalone
- ionicons

Todas las dependencias están instaladas automáticamente por Ionic.

## Notas

- La aplicación utiliza la arquitectura de componentes Standalone (Angular 14+)
- Los Observables se suscriben con patrón de unsubscribe automático usando takeUntil
- El servicio DataService está inyectable en toda la aplicación (providedIn: 'root')
- Las rutas utilizan lazy loading para mejorar rendimiento
- Los estilos SCSS están organizados por componente

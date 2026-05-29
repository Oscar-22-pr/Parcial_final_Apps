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

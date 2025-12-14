import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

export interface Plant {
  _id?: string;
  name: string;
  type?: string;
  obtained?: string;
  price?: number;
  water?: string; // "Low", "Medium", "High"
  notes?: string;

  waterL?: string; // last watered date
  waterN?: string; // next water due date
}


@Injectable({
  providedIn: 'root'
})
export class PlantsService {
  private plantsUrl = 'http://localhost:3000/plants';

  constructor(private http: HttpClient) {
    console.log('PlantsService: constructed, plantsUrl=', this.plantsUrl);
  }

  getPlants(): Observable<Plant[]> {
    console.log('PlantsService: getPlants called');
    return this.http.get<Plant[]>(this.plantsUrl).pipe(
      tap(data => console.log('PlantsService: received data', data)),
      catchError(err => {
        console.error('PlantsService: HTTP error', err);
        return throwError(() => err);
      })
    );
  }

  createPlant(plant: Plant): Observable<Plant> {
    console.log('PlantsService: createPlant called', plant);
    return this.http.post<Plant>(this.plantsUrl, plant).pipe(
      tap(data => console.log('PlantsService: plant created', data)),
      catchError(err => {
        console.error('PlantsService: create error', err);
        return throwError(() => err);
      })
    );
  }

  updatePlant(id: string, plant: Plant): Observable<Plant> {
    console.log('PlantsService: updatePlant called', id, plant);
    return this.http.put<Plant>(`${this.plantsUrl}/${id}`, plant).pipe(
      tap(data => console.log('PlantsService: plant updated', data)),
      catchError(err => {
        console.error('PlantsService: update error', err);
        return throwError(() => err);
      })
    );
  }

  deletePlant(id: string): Observable<Plant> {
    console.log('PlantsService: deletePlant called', id);
    return this.http.delete<Plant>(`${this.plantsUrl}/${id}`).pipe(
      tap(data => console.log('PlantsService: plant deleted', data)),
      catchError(err => {
        console.error('PlantsService: delete error', err);
        return throwError(() => err);
      })
    );
  }

  waterPlant(id: string, plant: Plant): Observable<Plant> {
    console.log('PlantsService: waterPlant called', id, plant);
    return this.http.put<Plant>(`${this.plantsUrl}/${id}`, plant).pipe(
      tap(data => console.log('PlantsService: plant watered', data)),
      catchError(err => {
        console.error('PlantsService: water error', err);
        return throwError(() => err);
      })
    );
  }
}

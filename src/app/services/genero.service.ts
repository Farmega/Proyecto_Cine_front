import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { GeneroModel } from '../interface/genero.interface';
import { Observable } from 'rxjs';

@Service()
export class GeneroService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/genero`;

    public obtenerGeneros(): Observable<GeneroModel[]> {
        return this.http.get<GeneroModel[]>(`${this.apiUrl}`);
    }

    public crearGenero(genero: GeneroModel): Observable<GeneroModel> {
        return this.http.post<GeneroModel>(`${this.apiUrl}`, genero);
    }

    public actualizarGenero(id: number, genero: GeneroModel): Observable<GeneroModel> {
        return this.http.put<GeneroModel>(`${this.apiUrl}/${id}`, genero);
    }

    public eliminarGenero(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { PeliculaModel } from '../interface/pelicula.interface';
import { Observable } from 'rxjs';

@Service()
export class PeliculaService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/pelicula`;

    public obtenerPeliculas(): Observable<PeliculaModel[]> {
        return this.http.get<PeliculaModel[]>(`${this.apiUrl}`);
    }

    public crearPelicula(pelicula: PeliculaModel): Observable<PeliculaModel> {
        return this.http.post<PeliculaModel>(`${this.apiUrl}`, pelicula);
    }

    public actualizarPelicula(id: number, pelicula: PeliculaModel): Observable<PeliculaModel> {
        return this.http.put<PeliculaModel>(`${this.apiUrl}/${id}`, pelicula);
    }

    public eliminarPelicula(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

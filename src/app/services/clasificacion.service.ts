import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { ClasificacionModel } from '../interface/clasificacion.interface';
import { Observable } from 'rxjs';

@Service()
export class ClasificacionService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/clasificacion`;

    public obtenerClasificaciones(): Observable<ClasificacionModel[]> {
        return this.http.get<ClasificacionModel[]>(`${this.apiUrl}`);
    }

    public crearClasificacion(clasificacion: ClasificacionModel): Observable<ClasificacionModel> {
        return this.http.post<ClasificacionModel>(`${this.apiUrl}`, clasificacion);
    }

    public actualizarClasificacion(id: number, clasificacion: ClasificacionModel): Observable<ClasificacionModel> {
        return this.http.put<ClasificacionModel>(`${this.apiUrl}/${id}`, clasificacion);
    }

    public eliminarClasificacion(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

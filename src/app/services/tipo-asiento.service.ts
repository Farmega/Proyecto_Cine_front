import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { TipoAsientoModel } from '../interface/tipo-asiento.interface';
import { Observable } from 'rxjs';

@Service()
export class TipoAsientoService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/tipo-asiento`;

    public obtenerTiposAsiento(): Observable<TipoAsientoModel[]> {
        return this.http.get<TipoAsientoModel[]>(`${this.apiUrl}`);
    }

    public crearTipoAsiento(tipoAsiento: TipoAsientoModel): Observable<TipoAsientoModel> {
        return this.http.post<TipoAsientoModel>(`${this.apiUrl}`, tipoAsiento);
    }

    public actualizarTipoAsiento(id: number, tipoAsiento: TipoAsientoModel): Observable<TipoAsientoModel> {
        return this.http.put<TipoAsientoModel>(`${this.apiUrl}/${id}`, tipoAsiento);
    }

    public eliminarTipoAsiento(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

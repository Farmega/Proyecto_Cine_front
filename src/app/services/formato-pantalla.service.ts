import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { FormatoPantallaModel } from '../interface/formato-pantalla.interface';
import { Observable } from 'rxjs';

@Service()
export class FormatoPantallaService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/formato-pantalla`;

    public obtenerFormatosPantalla(): Observable<FormatoPantallaModel[]> {
        return this.http.get<FormatoPantallaModel[]>(`${this.apiUrl}`);
    }

    public crearFormatoPantalla(formato: FormatoPantallaModel): Observable<FormatoPantallaModel> {
        return this.http.post<FormatoPantallaModel>(`${this.apiUrl}`, formato);
    }

    public actualizarFormatoPantalla(id: number, formato: FormatoPantallaModel): Observable<FormatoPantallaModel> {
        return this.http.put<FormatoPantallaModel>(`${this.apiUrl}/${id}`, formato);
    }

    public eliminarFormatoPantalla(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

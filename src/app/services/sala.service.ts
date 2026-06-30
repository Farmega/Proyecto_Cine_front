import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { SalaModel } from '../interface/sala.interface';
import { Observable } from 'rxjs';

@Service()
export class SalaService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/sala`;

    public obtenerSalas(): Observable<SalaModel[]> {
        return this.http.get<SalaModel[]>(`${this.apiUrl}`);
    }

    public crearSala(sala: SalaModel): Observable<SalaModel> {
        return this.http.post<SalaModel>(`${this.apiUrl}`, sala);
    }

    public actualizarSala(id: number, sala: SalaModel): Observable<SalaModel> {
        return this.http.put<SalaModel>(`${this.apiUrl}/${id}`, sala);
    }

    public eliminarSala(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

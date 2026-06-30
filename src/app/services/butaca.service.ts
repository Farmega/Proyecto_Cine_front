import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { ButacaModel } from '../interface/butaca.interface';
import { Observable } from 'rxjs';

@Service()
export class ButacaService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/butaca`;

    public obtenerButacas(): Observable<ButacaModel[]> {
        return this.http.get<ButacaModel[]>(`${this.apiUrl}`);
    }

    public obtenerButacasPorSala(nroSala: number): Observable<ButacaModel[]> {
        return this.http.get<ButacaModel[]>(`${this.apiUrl}?nro_sala=${nroSala}`);
    }

    public crearButaca(butaca: ButacaModel): Observable<ButacaModel> {
        return this.http.post<ButacaModel>(`${this.apiUrl}`, butaca);
    }

    public actualizarButaca(id: number, butaca: ButacaModel): Observable<ButacaModel> {
        return this.http.put<ButacaModel>(`${this.apiUrl}/${id}`, butaca);
    }

    public eliminarButaca(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

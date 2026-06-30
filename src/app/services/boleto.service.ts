import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { BoletoModel } from '../interface/boleto.interface';
import { Observable } from 'rxjs';

@Service()
export class BoletoService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/boleto`;

    public obtenerBoletos(): Observable<BoletoModel[]> {
        return this.http.get<BoletoModel[]>(`${this.apiUrl}`);
    }

    public obtenerBoletosPorFecha(fecha?: string): Observable<BoletoModel[]> {
        const params = fecha ? `?fecha_compra=${fecha}` : '';
        return this.http.get<BoletoModel[]>(`${this.apiUrl}${params}`);
    }

    public obtenerBoletosPorFuncion(idFuncion: number): Observable<BoletoModel[]> {
        return this.http.get<BoletoModel[]>(`${this.apiUrl}?id_funcion=${idFuncion}`);
    }

    public crearBoleto(boleto: BoletoModel): Observable<BoletoModel> {
        return this.http.post<BoletoModel>(`${this.apiUrl}`, boleto);
    }

    public actualizarBoleto(id: number, boleto: BoletoModel): Observable<BoletoModel> {
        return this.http.put<BoletoModel>(`${this.apiUrl}/${id}`, boleto);
    }

    public eliminarBoleto(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

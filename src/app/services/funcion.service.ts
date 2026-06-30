import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { FuncionModel } from '../interface/funcion.interface';
import { Observable } from 'rxjs';

@Service()
export class FuncionService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/funcion`;

    public obtenerFunciones(): Observable<FuncionModel[]> {
        return this.http.get<FuncionModel[]>(`${this.apiUrl}`);
    }

    public obtenerFuncionPorId(id: number): Observable<FuncionModel> {
        return this.http.get<FuncionModel>(`${this.apiUrl}/${id}`);
    }

    public obtenerFuncionesPorPelicula(idPelicula: number): Observable<FuncionModel[]> {
        return this.http.get<FuncionModel[]>(`${this.apiUrl}?id_pelicula=${idPelicula}`);
    }

    public crearFuncion(funcion: FuncionModel): Observable<FuncionModel> {
        return this.http.post<FuncionModel>(`${this.apiUrl}`, funcion);
    }

    public actualizarFuncion(id: number, funcion: FuncionModel): Observable<FuncionModel> {
        return this.http.put<FuncionModel>(`${this.apiUrl}/${id}`, funcion);
    }

    public eliminarFuncion(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}

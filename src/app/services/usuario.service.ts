import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service } from '@angular/core';
import { environments } from "../environments/environments";
import { UsuarioModel } from '../interface/usuario.interface';
import { Observable } from 'rxjs';

@Service()
export class UsuarioService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environments.API_URL}/usuario`;

    public obtenerUsuarios():Observable<UsuarioModel[]> {
        return this.http.get<UsuarioModel[]>(`${this.apiUrl}`);
    }
 
    public crearUsuario(usuario: UsuarioModel):Observable<UsuarioModel> {
        return this.http.post<UsuarioModel>(`${this.apiUrl}`, usuario);
    }

    public actualizarUsuario(id: number, usuario: UsuarioModel): Observable<UsuarioModel> {
        return this.http.put<UsuarioModel>(`${this.apiUrl}/${id}`, usuario);
    }

    public eliminarUsuario(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
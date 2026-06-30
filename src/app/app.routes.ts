import { Routes } from '@angular/router';
import { Usuario } from './modules/usuario/usuario';
import { Pelicula } from './modules/pelicula/pelicula';
import { Funcion } from './modules/funcion/funcion';
import { Sala } from './modules/sala/sala';
import { Cartelera } from './modules/cartelera/cartelera';
import { Boleto } from './modules/boleto/boleto';
import { Historial } from './modules/historial/historial';

export const routes: Routes = [
    {
        path: '',
        redirectTo: '/cartelera',
        pathMatch: 'full'
    },
    {
        path: 'cartelera',
        component: Cartelera
    },
    {
        path: 'usuarios',
        component: Usuario
    },
    {
        path: 'peliculas',
        component: Pelicula
    },
    {
        path: 'peliculas/:id/funciones',
        component: Funcion
    },
    {
        path: 'salas',
        component: Sala
    },
    {
        path: 'funcion/:id/comprar',
        component: Boleto
    },
    {
        path: 'historial',
        component: Historial
    }
];

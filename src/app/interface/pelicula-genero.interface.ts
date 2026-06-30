import { GeneroModel } from './genero.interface';

export interface PeliculaGeneroModel {
    id_pelicula?: number;
    id_genero?: number;
    genero: GeneroModel;
}

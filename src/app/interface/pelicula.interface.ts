import { PeliculaGeneroModel } from './pelicula-genero.interface';
import { ClasificacionModel } from './clasificacion.interface';

export interface PeliculaModel {
    id_pelicula?: number;
    nombre_pelicula: string;
    sinopsis?: string;
    reparto?: string;
    duracion: string | null;
    director_pelicula: string;
    url_imagen?: string | null;
    id_clasificacion?: number | null;
    clasificacion?: ClasificacionModel;
    generos?: PeliculaGeneroModel[];
}
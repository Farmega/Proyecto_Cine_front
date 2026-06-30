import { FormatoSalaModel } from './formato-sala.interface';

export interface SalaModel {
    nro_sala?: number;
    nro_capacidad: number;
    formatos?: FormatoSalaModel[];
}

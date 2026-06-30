import { FormatoPantallaModel } from './formato-pantalla.interface';

export interface FormatoSalaModel {
    nro_sala?: number;
    id_formato_pantalla?: number;
    formato_pantalla?: FormatoPantallaModel;
}

export interface BoletoModel {
    id_boleto?: number;
    id_funcion?: number | null;
    id_user?: number | null;
    nro_sala?: number | null;
    id_butaca?: number | null;
    precio_total: number;
    fecha_compra: string;
    funcion?: {
        id_funcion?: number;
        hora_funcion?: string;
        pelicula?: { nombre_pelicula?: string };
    };
    sala?: { nro_sala?: number; nro_capacidad?: number };
    butaca?: { nro_butaca?: string };
    usuario?: { nombre_user?: string; correo_user?: string };
}

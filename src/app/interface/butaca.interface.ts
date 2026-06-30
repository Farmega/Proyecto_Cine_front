import { ButacaTipoModel } from './butaca-tipo.interface';

export interface ButacaModel {
    id_butaca?: number;
    nro_butaca: string;
    nro_sala?: number | null;
    id_tipo_asiento?: number | null;
    butaca_tipo?: ButacaTipoModel[];
    tipos?: { id_tipo_asiento: number; tipo_asiento?: { id_tipo_asiento: number; tipo_asiento: string; precio_asiento: number } }[];
    tipos_ids?: number[];
}

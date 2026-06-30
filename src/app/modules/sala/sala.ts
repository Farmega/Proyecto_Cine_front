import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SalaService } from '../../services/sala.service';
import { ButacaService } from '../../services/butaca.service';
import { FormatoPantallaService } from '../../services/formato-pantalla.service';
import { TipoAsientoService } from '../../services/tipo-asiento.service';
import { SalaModel } from '../../interface/sala.interface';
import { ButacaModel } from '../../interface/butaca.interface';
import { FormatoPantallaModel } from '../../interface/formato-pantalla.interface';
import { TipoAsientoModel } from '../../interface/tipo-asiento.interface';

@Component({
  selector: 'app-sala',
  imports: [ReactiveFormsModule],
  templateUrl: './sala.html',
  styleUrl: './sala.css',
})
export class Sala implements OnInit {
  private readonly salaService = inject(SalaService);
  private readonly butacaService = inject(ButacaService);
  private readonly formatoService = inject(FormatoPantallaService);
  private readonly tipoAsientoService = inject(TipoAsientoService);
  private readonly fb = inject(FormBuilder);

  protected salas = signal<SalaModel[]>([]);
  protected formatosDisponibles = signal<FormatoPantallaModel[]>([]);
  protected tiposAsiento = signal<TipoAsientoModel[]>([]);
  protected salaForm: FormGroup;
  protected editando = signal(false);
  protected idEditando = signal<number | null>(null);
  protected mostrarForm = signal(false);
  protected formatosSeleccionados = signal<Set<number>>(new Set());

  // Vista de butacas
  protected salaSeleccionada = signal<SalaModel | null>(null);
  protected butacas = signal<ButacaModel[]>([]);
  protected mostrandoButacas = signal(false);
  protected generando = signal(false);
  protected butacaEditando = signal<ButacaModel | null>(null);

  constructor() {
    this.salaForm = this.fb.group({
      nro_capacidad: ['', [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit() {
    this.obtenerSalas();
    this.formatoService.obtenerFormatosPantalla().subscribe({
      next: (f) => this.formatosDisponibles.set(f),
    });
    this.tipoAsientoService.obtenerTiposAsiento().subscribe({
      next: (t) => this.tiposAsiento.set(t),
    });
  }

  protected toggleFormato(id: number): void {
    this.formatosSeleccionados.update(s => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  // ─── CRUD Salas ───

  protected obtenerSalas(): void {
    this.salaService.obtenerSalas().subscribe({
      next: (salas) => this.salas.set(salas),
      error: (err) => console.error('Error al obtener salas:', err),
    });
  }

  protected abrirFormulario(sala?: SalaModel): void {
    this.mostrarForm.set(true);
    if (sala) {
      this.editando.set(true);
      this.idEditando.set(sala.nro_sala!);
      this.salaForm.patchValue(sala);
      const ids = sala.formatos?.map(f => f.id_formato_pantalla!) ?? [];
      this.formatosSeleccionados.set(new Set(ids));
    } else {
      this.editando.set(false);
      this.idEditando.set(null);
      this.salaForm.reset();
      this.formatosSeleccionados.set(new Set());
    }
  }

  protected cancelar(): void {
    this.mostrarForm.set(false);
    this.editando.set(false);
    this.idEditando.set(null);
    this.salaForm.reset();
    this.formatosSeleccionados.set(new Set());
  }

  protected guardar(): void {
    if (this.salaForm.invalid) return;

    const formValues = this.salaForm.value;
    const formatos_ids = Array.from(this.formatosSeleccionados());

    if (this.editando() && this.idEditando() !== null) {
      const id = this.idEditando()!;
      const sala = { ...formValues, nro_sala: id, formatos_ids };
      this.salaService.actualizarSala(id, sala).subscribe({
        next: () => { this.obtenerSalas(); this.cancelar(); },
        error: (err) => console.error('Error al actualizar sala:', err),
      });
    } else {
      const sala = { ...formValues, formatos_ids };
      this.salaService.crearSala(sala).subscribe({
        next: (creada) => {
          this.obtenerSalas();
          this.generarButacas(creada.nro_sala!, creada.nro_capacidad);
          this.cancelar();
        },
        error: (err) => console.error('Error al crear sala:', err),
      });
    }
  }

  protected eliminarSala(id: number): void {
    if (confirm('¿Eliminar esta sala?')) {
      this.salaService.eliminarSala(id).subscribe({
        next: () => this.obtenerSalas(),
        error: (err) => console.error('Error al eliminar sala:', err),
      });
    }
  }

  // ─── Generar Butacas ───

  private generarButacas(nroSala: number, capacidad: number): void {
    // Verificar si ya existen butacas para esta sala
    this.butacaService.obtenerButacasPorSala(nroSala).subscribe({
      next: (existentes) => {
        const soloDeEstaSala = existentes.filter(b => b.nro_sala === nroSala);
        if (soloDeEstaSala.length > 0) {
          this.generando.set(false);
          return; // Ya tiene butacas, no generar duplicados
        }
        this.generarButacasNuevas(nroSala, capacidad);
      },
      error: () => this.generarButacasNuevas(nroSala, capacidad),
    });
  }

  private generarButacasNuevas(nroSala: number, capacidad: number): void {
    this.generando.set(true);
    const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const colsPorFila = 10;
    let creadas = 0;
    let filaIdx = 0;

    const crearSiguiente = () => {
      if (creadas >= capacidad) {
        this.generando.set(false);
        return;
      }
      const letra = letras[filaIdx];
      const num = (creadas % colsPorFila) + 1;
      const nroButaca = `${letra}${num}`;
      const butaca = { nro_butaca: nroButaca, nro_sala: nroSala, tipos_ids: [1] };

      this.butacaService.crearButaca(butaca).subscribe({
        next: () => {
          creadas++;
          if (creadas % colsPorFila === 0) filaIdx++;
          crearSiguiente();
        },
        error: (err) => {
          console.error('Error al crear butaca:', err);
          creadas++;
          crearSiguiente();
        },
      });
    };

    crearSiguiente();
  }

  // ─── Gestión de Butacas ───

  protected verButacas(sala: SalaModel): void {
    this.salaSeleccionada.set(sala);
    this.mostrandoButacas.set(true);
    this.butacaService.obtenerButacasPorSala(sala.nro_sala!).subscribe({
      next: (butacas) => {
        // Filtrar solo las butacas de esta sala y eliminar duplicados por nro_butaca
        const filtradas = butacas
          .filter(b => b.nro_sala === sala.nro_sala)
          .filter((b, i, arr) => arr.findIndex(x => x.nro_butaca === b.nro_butaca) === i);
        this.butacas.set(filtradas);
      },
    });
  }

  protected cerrarButacas(): void {
    this.mostrandoButacas.set(false);
    this.salaSeleccionada.set(null);
    this.butacas.set([]);
    this.butacaEditando.set(null);
  }

  protected editarTipoButaca(butaca: ButacaModel): void {
    this.butacaEditando.set(
      this.butacaEditando()?.id_butaca === butaca.id_butaca ? null : butaca
    );
  }

  protected cambiarTipoAsiento(butaca: ButacaModel, idTipo: number): void {
    if (!butaca.id_butaca) return;
    const actualizada = { ...butaca, tipos_ids: [idTipo] };
    this.butacaService.actualizarButaca(butaca.id_butaca, actualizada).subscribe({
      next: () => {
        this.butacas.update(list =>
          list.map(b => b.id_butaca === butaca.id_butaca
            ? { ...b, tipos: [{ id_tipo_asiento: idTipo }], id_tipo_asiento: idTipo }
            : b)
        );
        this.butacaEditando.set(null);
      },
    });
  }

  // ─── Utilidades ───

  protected obtenerIdTipoButaca(butaca: ButacaModel): number | null {
    return butaca.id_tipo_asiento
      ?? butaca.tipos?.[0]?.id_tipo_asiento
      ?? (butaca as any).butaca_tipo?.[0]?.id_tipo_asiento
      ?? null;
  }

  protected obtenerFilas(): { letra: string; butacas: ButacaModel[] }[] {
    const butacas = this.butacas();
    const mapa = new Map<string, ButacaModel[]>();
    for (const b of butacas) {
      const letra = b.nro_butaca.charAt(0).toUpperCase();
      if (!mapa.has(letra)) mapa.set(letra, []);
      mapa.get(letra)!.push(b);
    }
    return Array.from(mapa.entries())
      .map(([letra, buts]) => ({
        letra,
        butacas: buts.sort((a, b) => {
          const na = parseInt(a.nro_butaca.slice(1)) || 0;
          const nb = parseInt(b.nro_butaca.slice(1)) || 0;
          return na - nb;
        }),
      }))
      .sort((a, b) => a.letra.localeCompare(b.letra));
  }

  protected obtenerNombreFormato(id: number | null | undefined): string {
    if (id == null) return '-';
    const f = this.formatosDisponibles().find(x => x.id_formato_pantalla === id);
    return f?.tipo_formato ?? '-';
  }

  protected obtenerNombreTipoAsiento(butaca: ButacaModel): string {
    const id = butaca.id_tipo_asiento
      ?? butaca.tipos?.[0]?.id_tipo_asiento
      ?? (butaca as any).butaca_tipo?.[0]?.id_tipo_asiento;
    if (id == null) return 'Sin tipo';
    const t = this.tiposAsiento().find(x => x.id_tipo_asiento === id);
    return t ? t.tipo_asiento : 'Sin tipo';
  }

  protected obtenerNombresFormatos(sala: SalaModel): string {
    return sala.formatos?.map(f => this.obtenerNombreFormato(f.id_formato_pantalla)).join(', ') || '—';
  }
}

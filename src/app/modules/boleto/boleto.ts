import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FuncionService } from '../../services/funcion.service';
import { SalaService } from '../../services/sala.service';
import { ButacaService } from '../../services/butaca.service';
import { BoletoService } from '../../services/boleto.service';
import { FormatoPantallaService } from '../../services/formato-pantalla.service';
import { TipoAsientoService } from '../../services/tipo-asiento.service';
import { PeliculaService } from '../../services/pelicula.service';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioModel } from '../../interface/usuario.interface';
import { FuncionModel } from '../../interface/funcion.interface';
import { SalaModel } from '../../interface/sala.interface';
import { ButacaModel } from '../../interface/butaca.interface';
import { BoletoModel } from '../../interface/boleto.interface';
import { FormatoPantallaModel } from '../../interface/formato-pantalla.interface';
import { TipoAsientoModel } from '../../interface/tipo-asiento.interface';
import { PeliculaModel } from '../../interface/pelicula.interface';

@Component({
  selector: 'app-boleto',
  imports: [RouterLink],
  templateUrl: './boleto.html',
  styleUrl: './boleto.css',
})
export class Boleto implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly funcionService = inject(FuncionService);
  private readonly salaService = inject(SalaService);
  private readonly butacaService = inject(ButacaService);
  private readonly boletoService = inject(BoletoService);
  private readonly formatoService = inject(FormatoPantallaService);
  private readonly tipoAsientoService = inject(TipoAsientoService);
  private readonly peliculaService = inject(PeliculaService);
  private readonly usuarioService = inject(UsuarioService);

  protected funcion = signal<FuncionModel | null>(null);
  protected pelicula = signal<PeliculaModel | null>(null);
  protected sala = signal<SalaModel | null>(null);
  protected formato = signal<FormatoPantallaModel | null>(null);
  protected butacas = signal<ButacaModel[]>([]);
  protected butacasOcupadas = signal<Set<number>>(new Set());
  protected tiposAsiento = signal<TipoAsientoModel[]>([]);
  protected usuarios = signal<UsuarioModel[]>([]);
  protected usuarioSeleccionado = signal<number | null>(null);
  protected butacasSeleccionadas = signal<Set<number>>(new Set());
  protected cargando = signal(true);
  protected comprando = signal(false);
  protected compraExitosa = signal(false);

  protected precioBase = computed(() => this.formato()?.precio_formato ?? 0);

  protected butacasSeleccionadasList = computed(() =>
    this.butacas().filter(b => this.butacasSeleccionadas().has(b.id_butaca!))
  );

  protected precioTotal = computed(() => {
    const ids = this.butacasSeleccionadas();
    if (ids.size === 0) return 0;
    let total = 0;
    for (const butaca of this.butacas()) {
      if (!ids.has(butaca.id_butaca!)) continue;
      const idTipo = butaca.id_tipo_asiento ?? butaca.tipos?.[0]?.id_tipo_asiento;
      const tipo = idTipo ? this.tiposAsiento().find(t => t.id_tipo_asiento === idTipo) : null;
      total += this.precioBase() + (tipo?.precio_asiento ?? 0);
    }
    return total;
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;
    this.cargarDatos(id);
  }

  private cargarDatos(idFuncion: number): void {
    // Obtener función desde el listado (el endpoint /:id no existe en backend)
    this.funcionService.obtenerFunciones().subscribe({
      next: (funciones) => {
        const funcion = funciones.find(f => f.id_funcion === idFuncion);
        if (!funcion) { this.cargando.set(false); return; }
        this.funcion.set(funcion);

        // Cargar película
        if (funcion.id_pelicula) {
          this.peliculaService.obtenerPeliculas().subscribe({
            next: (pelis) => {
              const p = pelis.find(x => x.id_pelicula === funcion.id_pelicula);
              if (p) this.pelicula.set(p);
            },
          });
        }

        // Cargar formato
        if (funcion.id_formato_pantalla) {
          this.formatoService.obtenerFormatosPantalla().subscribe({
            next: (formatos) => {
              const f = formatos.find(x => x.id_formato_pantalla === funcion.id_formato_pantalla);
              if (f) this.formato.set(f);
            },
          });
        }

        // Cargar sala y butacas
        if (funcion.nro_sala != null) {
          this.salaService.obtenerSalas().subscribe({
            next: (salas) => {
              const s = salas.find(x => x.nro_sala === funcion.nro_sala);
              if (s) this.sala.set(s);
            },
          });

          this.butacaService.obtenerButacasPorSala(funcion.nro_sala).subscribe({
            next: (butacas) => {
              // Filtrar por sala y eliminar duplicados
              const filtradas = butacas
                .filter(b => b.nro_sala === funcion.nro_sala)
                .filter((b, i, arr) => arr.findIndex(x => x.nro_butaca === b.nro_butaca) === i);
              this.butacas.set(filtradas);
              this.cargando.set(false);
            },
            error: () => this.cargando.set(false),
          });
        } else {
          this.cargando.set(false);
        }

        // Cargar butacas ocupadas para esta funcion
        this.boletoService.obtenerBoletosPorFuncion(idFuncion).subscribe({
          next: (boletos) => {
            const ocupadas = new Set<number>();
            for (const b of boletos) {
              if (b.id_butaca != null) ocupadas.add(b.id_butaca);
            }
            this.butacasOcupadas.set(ocupadas);
          },
        });

        // Cargar tipos de asiento
        this.tipoAsientoService.obtenerTiposAsiento().subscribe({
          next: (tipos) => this.tiposAsiento.set(tipos),
        });

        // Cargar usuarios
        this.usuarioService.obtenerUsuarios().subscribe({
          next: (usuarios) => this.usuarios.set(usuarios),
        });
      },
      error: () => this.cargando.set(false),
    });
  }

  protected estaOcupada(butaca: ButacaModel): boolean {
    return butaca.id_butaca != null && this.butacasOcupadas().has(butaca.id_butaca);
  }

  protected seleccionarUsuario(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.usuarioSeleccionado.set(val ? Number(val) : null);
  }

  protected toggleButaca(butaca: ButacaModel): void {
    if (this.estaOcupada(butaca) || this.comprando()) return;
    const id = butaca.id_butaca;
    if (id == null) return;
    this.butacasSeleccionadas.update(s => {
      const nuevo = new Set(s);
      if (nuevo.has(id)) nuevo.delete(id);
      else nuevo.add(id);
      return nuevo;
    });
  }

  protected comprarBoletos(): void {
    const func = this.funcion();
    const ids = Array.from(this.butacasSeleccionadas());
    if (ids.length === 0 || !func || this.comprando() || !this.usuarioSeleccionado()) return;

    this.comprando.set(true);
    let completados = 0;
    let errores = 0;

    for (const idButaca of ids) {
      const butaca = this.butacas().find(b => b.id_butaca === idButaca);
      if (!butaca) { completados++; continue; }
      const idTipo = butaca.id_tipo_asiento ?? butaca.tipos?.[0]?.id_tipo_asiento;
      const tipo = idTipo ? this.tiposAsiento().find(t => t.id_tipo_asiento === idTipo) : null;
      const precioTotal = this.precioBase() + (tipo?.precio_asiento ?? 0);

      const boleto: BoletoModel = {
        id_funcion: func.id_funcion,
        id_user: this.usuarioSeleccionado(),
        nro_sala: func.nro_sala,
        id_butaca: idButaca,
        precio_total: precioTotal,
        fecha_compra: new Date().toISOString().split('T')[0],
      };

      this.boletoService.crearBoleto(boleto).subscribe({
        next: () => {
          completados++;
          this.butacasOcupadas.update(s => { const n = new Set(s); n.add(idButaca); return n; });
          if (completados + errores === ids.length) this.finalizarCompra(errores === 0);
        },
        error: (err) => {
          console.error('Error al comprar boleto para butaca', idButaca, err);
          errores++;
          if (completados + errores === ids.length) this.finalizarCompra(false);
        },
      });
    }
  }

  private finalizarCompra(exito: boolean): void {
    this.comprando.set(false);
    if (exito) {
      this.compraExitosa.set(true);
      this.butacasSeleccionadas.set(new Set());
    } else {
      alert('Algunos boletos no pudieron procesarse. Revisa la consola.');
      this.butacasSeleccionadas.set(new Set());
    }
  }

  // Agrupa butacas por fila (letra inicial)
  protected obtenerFilas(): { letra: string; butacas: ButacaModel[] }[] {
    const butacas = this.butacas();
    const mapa = new Map<string, ButacaModel[]>();
    for (const b of butacas) {
      const letra = b.nro_butaca.charAt(0).toUpperCase();
      if (!mapa.has(letra)) mapa.set(letra, []);
      mapa.get(letra)!.push(b);
    }
    const filas: { letra: string; butacas: ButacaModel[] }[] = [];
    for (const [letra, butacasList] of mapa) {
      butacasList.sort((a, b) => {
        const numA = parseInt(a.nro_butaca.slice(1)) || 0;
        const numB = parseInt(b.nro_butaca.slice(1)) || 0;
        return numA - numB;
      });
      filas.push({ letra, butacas: butacasList });
    }
    filas.sort((a, b) => a.letra.localeCompare(b.letra));
    return filas;
  }

  protected obtenerNombreTipoAsiento(id: number | null | undefined): string {
    if (id == null) return 'General';
    const tipo = this.tiposAsiento().find(t => t.id_tipo_asiento === id);
    return tipo ? tipo.tipo_asiento : 'General';
  }
}

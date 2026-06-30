import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PeliculaService } from '../../services/pelicula.service';
import { FuncionService } from '../../services/funcion.service';
import { SalaService } from '../../services/sala.service';
import { FormatoPantallaService } from '../../services/formato-pantalla.service';
import { PeliculaModel } from '../../interface/pelicula.interface';
import { FuncionModel } from '../../interface/funcion.interface';
import { SalaModel } from '../../interface/sala.interface';
import { FormatoPantallaModel } from '../../interface/formato-pantalla.interface';

interface FuncionAgrupada {
  fecha: string;
  funciones: FuncionModel[];
}

@Component({
  selector: 'app-cartelera',
  imports: [RouterLink],
  templateUrl: './cartelera.html',
  styleUrl: './cartelera.css',
})
export class Cartelera implements OnInit {
  private readonly peliculaService = inject(PeliculaService);
  private readonly funcionService = inject(FuncionService);
  private readonly salaService = inject(SalaService);
  private readonly formatoService = inject(FormatoPantallaService);

  protected peliculasConFunciones = signal<{ pelicula: PeliculaModel; grupos: FuncionAgrupada[] }[]>([]);
  protected salas = signal<SalaModel[]>([]);
  protected formatos = signal<FormatoPantallaModel[]>([]);
  protected cargando = signal(true);

  ngOnInit() {
    this.cargarDatos();
  }

  private cargarDatos(): void {
    this.cargando.set(true);

    this.salaService.obtenerSalas().subscribe({
      next: (salas) => this.salas.set(salas),
    });

    this.formatoService.obtenerFormatosPantalla().subscribe({
      next: (formatos) => this.formatos.set(formatos),
    });

    this.peliculaService.obtenerPeliculas().subscribe({
      next: (peliculas) => {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const results: { pelicula: PeliculaModel; grupos: FuncionAgrupada[] }[] = [];

        let completadas = 0;
        for (const pelicula of peliculas) {
          this.funcionService.obtenerFuncionesPorPelicula(pelicula.id_pelicula!).subscribe({
            next: (funciones) => {
              const vigentes = funciones.filter(f => {
                if (!f.fecha_funcion) return false;
                const fechaFunc = new Date(f.fecha_funcion + 'T00:00:00');
                return fechaFunc >= hoy;
              });

              const gruposMap = new Map<string, FuncionModel[]>();
              for (const f of vigentes) {
                const fecha = f.fecha_funcion!;
                if (!gruposMap.has(fecha)) gruposMap.set(fecha, []);
                gruposMap.get(fecha)!.push(f);
              }

              const grupos: FuncionAgrupada[] = [];
              for (const [fecha, funcs] of gruposMap) {
                funcs.sort((a, b) => (a.hora_funcion || '').localeCompare(b.hora_funcion || ''));
                grupos.push({ fecha, funciones: funcs });
              }
              grupos.sort((a, b) => a.fecha.localeCompare(b.fecha));

              if (grupos.length > 0) results.push({ pelicula, grupos });
              completadas++;
              if (completadas === peliculas.length) {
                this.peliculasConFunciones.set(results);
                this.cargando.set(false);
              }
            },
            error: () => {
              completadas++;
              if (completadas === peliculas.length) {
                this.peliculasConFunciones.set(results);
                this.cargando.set(false);
              }
            },
          });
        }
        if (peliculas.length === 0) this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected formatearFecha(fecha: string): string {
    if (!fecha) return '';
    const d = new Date(fecha + 'T00:00:00');
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);
    const opciones: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };

    if (d.getTime() === hoy.getTime()) return 'Hoy';
    if (d.getTime() === manana.getTime()) return 'Mañana';
    return d.toLocaleDateString('es-MX', opciones);
  }

  protected obtenerNombreSala(nro: number | null | undefined): string {
    if (nro == null) return '-';
    const sala = this.salas().find(s => s.nro_sala === nro);
    return sala ? `Sala ${sala.nro_sala}` : `Sala ${nro}`;
  }

  protected obtenerNombreFormato(id: number | null | undefined): string {
    if (id == null) return '-';
    const f = this.formatos().find(x => x.id_formato_pantalla === id);
    return f ? f.tipo_formato : '-';
  }
}

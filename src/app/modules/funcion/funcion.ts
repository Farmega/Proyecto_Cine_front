import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FuncionService } from '../../services/funcion.service';
import { SalaService } from '../../services/sala.service';
import { FormatoPantallaService } from '../../services/formato-pantalla.service';
import { PeliculaService } from '../../services/pelicula.service';
import { FuncionModel } from '../../interface/funcion.interface';
import { SalaModel } from '../../interface/sala.interface';
import { FormatoPantallaModel } from '../../interface/formato-pantalla.interface';
import { PeliculaModel } from '../../interface/pelicula.interface';

@Component({
  selector: 'app-funcion',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './funcion.html',
  styleUrl: './funcion.css',
})
export class Funcion implements OnInit {
  private readonly funcionService = inject(FuncionService);
  private readonly salaService = inject(SalaService);
  private readonly formatoService = inject(FormatoPantallaService);
  private readonly peliculaService = inject(PeliculaService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  protected peliculaId = signal<number>(0);
  protected pelicula = signal<PeliculaModel | null>(null);
  protected funciones = signal<FuncionModel[]>([]);
  protected salas = signal<SalaModel[]>([]);
  protected formatos = signal<FormatoPantallaModel[]>([]);
  protected formatosFiltrados = signal<FormatoPantallaModel[]>([]);
  protected funcionForm: FormGroup;
  protected editando = signal(false);
  protected idEditando = signal<number | null>(null);
  protected mostrarForm = signal(false);

  constructor() {
    this.funcionForm = this.fb.group({
      fecha_funcion: ['', Validators.required],
      hora_funcion: ['', Validators.required],
      nro_sala: [null, Validators.required],
      id_formato_pantalla: [null, Validators.required],
    });

    // Filtrar formatos cuando cambie la sala seleccionada
    this.funcionForm.get('nro_sala')?.valueChanges.subscribe(nroSala => {
      this.funcionForm.get('id_formato_pantalla')?.setValue(null);
      if (nroSala == null) {
        this.formatosFiltrados.set([]);
        return;
      }
      const sala = this.salas().find(s => s.nro_sala === nroSala);
      if (!sala?.formatos || sala.formatos.length === 0) {
        this.formatosFiltrados.set(this.formatos());
        return;
      }
      const ids = new Set(sala.formatos.map(f => f.id_formato_pantalla!));
      this.formatosFiltrados.set(this.formatos().filter(f => ids.has(f.id_formato_pantalla!)));
    });
  }

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.peliculaId.set(id);
    this.cargarDatos();
  }

  private cargarDatos(): void {
    this.peliculaService.obtenerPeliculas().subscribe({
      next: (peliculas) => {
        const p = peliculas.find(x => x.id_pelicula === this.peliculaId());
        if (p) this.pelicula.set(p);
      },
    });

    this.funcionService.obtenerFuncionesPorPelicula(this.peliculaId()).subscribe({
      next: (funciones) => this.funciones.set(funciones),
    });

    this.salaService.obtenerSalas().subscribe({
      next: (salas) => this.salas.set(salas),
    });

    this.formatoService.obtenerFormatosPantalla().subscribe({
      next: (formatos) => this.formatos.set(formatos),
    });
  }

  protected abrirFormulario(funcion?: FuncionModel): void {
    this.mostrarForm.set(true);
    if (funcion) {
      this.editando.set(true);
      this.idEditando.set(funcion.id_funcion!);
      this.funcionForm.patchValue({
        ...funcion,
        hora_funcion: funcion.hora_funcion?.slice(0, 5),
      });
    } else {
      this.editando.set(false);
      this.idEditando.set(null);
      this.funcionForm.reset();
    }
  }

  protected cancelar(): void {
    this.mostrarForm.set(false);
    this.funcionForm.reset();
  }

  protected guardar(): void {
    if (this.funcionForm.invalid) return;

    let formValues = this.funcionForm.value;

    // La BD espera hora en formato HH:MM:SS
    if (formValues.hora_funcion && formValues.hora_funcion.length === 5) {
      formValues = { ...formValues, hora_funcion: formValues.hora_funcion + ':00' };
    }

    if (this.editando() && this.idEditando() !== null) {
      const funcion: FuncionModel = {
        ...formValues,
        id_funcion: this.idEditando()!,
        id_pelicula: this.peliculaId(),
      };
      this.funcionService.actualizarFuncion(this.idEditando()!, funcion).subscribe({
        next: () => {
          this.cargarFunciones();
          this.cancelar();
        },
        error: (err) => console.error('Error al actualizar función:', err),
      });
    } else {
      const funcion: FuncionModel = {
        ...formValues,
        id_pelicula: this.peliculaId(),
      };
      this.funcionService.crearFuncion(funcion).subscribe({
        next: () => {
          this.cargarFunciones();
          this.cancelar();
        },
        error: (err) => console.error('Error al crear función:', err),
      });
    }
  }

  private cargarFunciones(): void {
    this.funcionService.obtenerFuncionesPorPelicula(this.peliculaId()).subscribe({
      next: (funciones) => this.funciones.set(funciones),
    });
  }

  protected eliminarFuncion(id: number): void {
    if (confirm('¿Eliminar esta función?')) {
      this.funcionService.eliminarFuncion(id).subscribe({
        next: () => this.cargarFunciones(),
        error: (err) => console.error('Error al eliminar función:', err),
      });
    }
  }

  protected obtenerNombreSala(nro: number | null | undefined): string {
    if (nro === null || nro === undefined) return '-';
    const sala = this.salas().find(s => s.nro_sala === nro);
    return sala ? `Sala ${sala.nro_sala}` : `Sala ${nro}`;
  }

  protected obtenerNombreFormato(id: number | null | undefined): string {
    if (id === null || id === undefined) return '-';
    const f = this.formatos().find(x => x.id_formato_pantalla === id);
    return f ? f.tipo_formato : `Formato #${id}`;
  }
}

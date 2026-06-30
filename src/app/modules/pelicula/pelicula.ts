import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PeliculaService } from '../../services/pelicula.service';
import { GeneroService } from '../../services/genero.service';
import { ClasificacionService } from '../../services/clasificacion.service';
import { PeliculaModel } from '../../interface/pelicula.interface';
import { GeneroModel } from '../../interface/genero.interface';
import { ClasificacionModel } from '../../interface/clasificacion.interface';

@Component({
  selector: 'app-pelicula',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './pelicula.html',
  styleUrl: './pelicula.css',
})
export class Pelicula implements OnInit {
  private readonly peliculaService = inject(PeliculaService);
  private readonly generoService = inject(GeneroService);
  private readonly clasificacionService = inject(ClasificacionService);
  private readonly fb = inject(FormBuilder);

  protected peliculas = signal<PeliculaModel[]>([]);
  protected todosGeneros = signal<GeneroModel[]>([]);
  protected generosSeleccionados = signal<Set<number>>(new Set());
  protected clasificaciones = signal<ClasificacionModel[]>([]);
  protected peliculaForm: FormGroup;
  protected editando = signal(false);
  protected idEditando = signal<number | null>(null);
  protected mostrarForm = signal(false);

  constructor() {
    this.peliculaForm = this.fb.group({
      nombre_pelicula: ['', Validators.required],
      sinopsis: [''],
      reparto: [''],
      duracion: ['', [Validators.required, Validators.pattern(/^\d{2}:\d{2}:\d{2}$/)]],
      director_pelicula: ['', Validators.required],
      url_imagen: [''],
      id_clasificacion: [null],
    });
  }

  ngOnInit() {
    this.obtenerPeliculas();
    this.cargarGeneros();
    this.cargarClasificaciones();
  }

  private cargarGeneros(): void {
    this.generoService.obtenerGeneros().subscribe({
      next: (generos) => this.todosGeneros.set(generos),
      error: (err) => console.error('Error al cargar géneros:', err),
    });
  }

  private cargarClasificaciones(): void {
    this.clasificacionService.obtenerClasificaciones().subscribe({
      next: (clasificaciones) => this.clasificaciones.set(clasificaciones),
      error: (err) => console.error('Error al cargar clasificaciones:', err),
    });
  }

  protected toggleGenero(idGenero: number): void {
    this.generosSeleccionados.update(s => {
      const nuevo = new Set(s);
      if (nuevo.has(idGenero)) {
        nuevo.delete(idGenero);
      } else {
        nuevo.add(idGenero);
      }
      return nuevo;
    });
  }

  protected generoEstaSeleccionado(idGenero: number): boolean {
    return this.generosSeleccionados().has(idGenero);
  }

  protected obtenerPeliculas(): void {
    this.peliculaService.obtenerPeliculas().subscribe({
      next: (peliculas) => this.peliculas.set(peliculas),
      error: (err) => console.error('Error al obtener peliculas:', err),
    });
  }

  protected abrirFormulario(pelicula?: PeliculaModel): void {
    this.mostrarForm.set(true);
    if (pelicula) {
      this.editando.set(true);
      this.idEditando.set(pelicula.id_pelicula!);
      this.peliculaForm.patchValue(pelicula);

      // Usar los géneros que vienen incluidos en la película
      if (pelicula.generos) {
        this.generosSeleccionados.set(new Set(pelicula.generos.map(g => g.id_genero!)));
      } else {
        this.generosSeleccionados.set(new Set());
      }
    } else {
      this.editando.set(false);
      this.idEditando.set(null);
      this.peliculaForm.reset();
      this.generosSeleccionados.set(new Set());
    }
  }

  protected cancelar(): void {
    this.mostrarForm.set(false);
    this.peliculaForm.reset();
    this.generosSeleccionados.set(new Set());
  }

  protected guardar(): void {
    if (this.peliculaForm.invalid) return;

    const formValues = this.peliculaForm.value;
    const generos_ids = Array.from(this.generosSeleccionados());

    // El backend espera generos_ids y clasificaciones_ids como arreglos de números
    const idClasificacion = formValues.id_clasificacion;
    const clasificaciones_ids = idClasificacion != null
      ? [idClasificacion as number]
      : [];
    const { id_clasificacion: _, ...restoFormValues } = formValues;

    if (this.editando() && this.idEditando() !== null) {
      const id = this.idEditando()!;
      const pelicula = {
        ...restoFormValues,
        id_pelicula: id,
        generos_ids,
        clasificaciones_ids,
      };
      console.log(' PUT /api/pelicula/' + id, JSON.stringify(pelicula, null, 2));
      this.peliculaService.actualizarPelicula(id, pelicula).subscribe({
        next: () => {
          console.log(' Película actualizada correctamente');
          this.obtenerPeliculas();
          this.cancelar();
        },
        error: (err) => console.error(' Error al actualizar pelicula:', err),
      });
    } else {
      const pelicula = {
        ...restoFormValues,
        generos_ids,
        clasificaciones_ids,
      };
      console.log(' POST /api/pelicula', JSON.stringify(pelicula, null, 2));
      this.peliculaService.crearPelicula(pelicula).subscribe({
        next: () => {
          console.log(' Película creada correctamente');
          this.obtenerPeliculas();
          this.cancelar();
        },
        error: (err) => console.error(' Error al crear pelicula:', err),
      });
    }
  }

  protected onErrorImagen(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  protected obtenerNombresGeneros(pelicula: PeliculaModel): string {
    if (!pelicula.generos || pelicula.generos.length === 0) return '—';
    return pelicula.generos.map(g => g.genero?.tipo_genero ?? '').filter(Boolean).join(', ');
  }

  protected eliminarPelicula(id: number): void {
    if (confirm('¿Eliminar esta película?')) {
      this.peliculaService.eliminarPelicula(id).subscribe({
        next: () => this.obtenerPeliculas(),
        error: (err) => console.error('Error al eliminar pelicula:', err),
      });
    }
  }
}

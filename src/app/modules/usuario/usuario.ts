import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioModel } from '../../interface/usuario.interface';

@Component({
  selector: 'app-usuario',
  imports: [ReactiveFormsModule],
  templateUrl: './usuario.html',
  styleUrl: './usuario.css',
})
export class Usuario implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly fb = inject(FormBuilder);

  protected usuarios = signal<UsuarioModel[]>([]);
  protected usuarioForm: FormGroup;
  protected editando = signal(false);
  protected idEditando = signal<number | null>(null);
  protected mostrarForm = signal(false);

  constructor() {
    this.usuarioForm = this.fb.group({
      nombre_user: ['', Validators.required],
      correo_user: ['', [Validators.required, Validators.email]],
      fecha_nacimiento_user: [''],
      nro_telefonico_user: [''],
    });
  }

  ngOnInit() {
    this.obtenerUsuarios();
  }

  protected formatearFecha(fecha: string | Date): string {
    if (!fecha) return '';
    const d = new Date(fecha);
    return d.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  protected obtenerUsuarios(): void {
    this.usuarioService.obtenerUsuarios().subscribe({
      next: (usuarios) => this.usuarios.set(usuarios),
      error: (err) => console.error('Error al obtener usuarios:', err),
    });
  }

  protected abrirFormulario(usuario?: UsuarioModel): void {
    this.mostrarForm.set(true);
    if (usuario) {
      this.editando.set(true);
      this.idEditando.set(usuario.id_user);
      this.usuarioForm.patchValue({
        ...usuario,
        fecha_nacimiento_user: usuario.fecha_nacimiento_user
          ? new Date(usuario.fecha_nacimiento_user).toISOString().split('T')[0]
          : '',
      });
    } else {
      this.editando.set(false);
      this.idEditando.set(null);
      this.usuarioForm.reset();
    }
  }

  protected cancelar(): void {
    this.mostrarForm.set(false);
    this.editando.set(false);
    this.idEditando.set(null);
    this.usuarioForm.reset();
  }

  protected guardar(): void {
    if (this.usuarioForm.invalid) return;

    const formValues = this.usuarioForm.value;

    if (this.editando() && this.idEditando() !== null) {
      const id = this.idEditando()!;
      const usuario: UsuarioModel = {
        ...formValues,
        id_user: id,
      };
      this.usuarioService.actualizarUsuario(id, usuario).subscribe({
        next: () => {
          this.obtenerUsuarios();
          this.cancelar();
        },
        error: (err) => console.error('Error al actualizar usuario:', err),
      });
    } else {
      this.usuarioService.crearUsuario(formValues).subscribe({
        next: () => {
          this.obtenerUsuarios();
          this.cancelar();
        },
        error: (err) => console.error('Error al crear usuario:', err),
      });
    }
  }

  protected eliminarUsuario(id: number): void {
    if (confirm('¿Eliminar este usuario?')) {
      this.usuarioService.eliminarUsuario(id).subscribe({
        next: () => this.obtenerUsuarios(),
        error: (err) => console.error('Error al eliminar usuario:', err),
      });
    }
  }
}


import { Component, OnInit, inject, signal } from '@angular/core';
import { BoletoService } from '../../services/boleto.service';
import { BoletoModel } from '../../interface/boleto.interface';

@Component({
  selector: 'app-historial',
  imports: [],
  templateUrl: './historial.html',
  styleUrl: './historial.css',
})
export class Historial implements OnInit {
  private readonly boletoService = inject(BoletoService);

  protected boletos = signal<BoletoModel[]>([]);
  protected fechaFiltro = signal('');
  protected cargando = signal(true);

  ngOnInit() {
    this.cargarBoletos();
  }

  protected cargarBoletos(): void {
    this.cargando.set(true);
    const fecha = this.fechaFiltro() || undefined;
    this.boletoService.obtenerBoletosPorFecha(fecha).subscribe({
      next: (boletos) => {
        this.boletos.set(boletos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected aplicarFiltro(fecha: string): void {
    this.fechaFiltro.set(fecha);
    this.cargarBoletos();
  }

  protected limpiarFiltro(): void {
    this.fechaFiltro.set('');
    this.cargarBoletos();
  }

  protected formatearFecha(fecha: string): string {
    if (!fecha) return '';
    const d = new Date(fecha + 'T00:00:00');
    return d.toLocaleDateString('es-MX', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  }

  protected formatearHora(hora: string | null | undefined): string {
    return hora?.slice(0, 5) ?? '';
  }
}

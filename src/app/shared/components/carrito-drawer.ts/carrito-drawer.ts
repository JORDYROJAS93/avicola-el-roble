import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CarritoService } from '../../../core/services/carrito.service';

@Component({
  selector: 'app-carrito-drawer',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './carrito-drawer.html',
  styleUrl: './carrito-drawer.css'
})
export class CarritoDrawerComponent {
  carritoService = inject(CarritoService);

  nombreCliente = signal<string>('');
  notasEntrega = signal<string>('');
}
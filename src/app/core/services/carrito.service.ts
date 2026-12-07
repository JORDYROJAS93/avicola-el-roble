import { Injectable, computed, effect, signal } from '@angular/core';
import { ItemCarrito } from '../models/item-carrito';
import { Producto } from '../models/producto';

const STORAGE_KEY = 'avicola_roble_carrito';

@Injectable({
  providedIn: 'root'
})
export class CarritoService {
  items = signal<ItemCarrito[]>(this.cargarDesdeStorage());
  abierto = signal<boolean>(false);
  // Total de unidades en el carrito (para el badge del Navbar)
  totalUnidades = computed(() =>
    this.items().reduce((acc, item) => acc + item.cantidad, 0)
  );

  abrir(): void {
    this.abierto.set(true);
  }

  cerrar(): void {
    this.abierto.set(false);
  }

  // Suma total en soles
  totalPrecio = computed(() =>
    this.items().reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0)
  );

  constructor() {
    // Guarda automáticamente en localStorage cada vez que cambia el carrito
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items()));
      } catch {
        // Ignorar si el navegador bloquea storage
      }
    });
  }

  private cargarDesdeStorage(): ItemCarrito[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  agregar(producto: Producto, cantidad: number = 1): void {
    if (!producto.id || producto.stock <= 0) return;

    this.items.update(lista => {
      const idx = lista.findIndex(i => i.producto.id === producto.id);
      if (idx > -1) {
        const nuevaCantidad = Math.min(lista[idx].cantidad + cantidad, producto.stock);
        const copia = [...lista];
        copia[idx] = { ...copia[idx], producto, cantidad: nuevaCantidad };
        return copia;
      }
      return [...lista, { producto, cantidad: Math.min(cantidad, producto.stock) }];
    });
  }

  actualizarCantidad(productoId: string, nuevaCantidad: number): void {
    if (nuevaCantidad <= 0) {
      this.eliminar(productoId);
      return;
    }

    this.items.update(lista =>
      lista.map(item => {
        if (item.producto.id !== productoId) return item;
        const tope = Math.min(nuevaCantidad, item.producto.stock);
        return { ...item, cantidad: tope };
      })
    );
  }

  eliminar(productoId: string): void {
    this.items.update(lista => lista.filter(i => i.producto.id !== productoId));
  }

  vaciar(): void {
    this.items.set([]);
  }

  generarLinkPedidoWhatsApp(nombreCliente: string = '', notas: string = ''): string {
    const telefono = '51991034053'; // Cámbialo por tu número real con código de país (51)
    const lineas = this.items().map(
      i => `• ${i.cantidad}x ${i.producto.nombre} (${i.producto.raza}) - S/ ${(i.producto.precio * i.cantidad).toFixed(2)}`
    );

    let mensaje = `Hola *Avícola El Roble*, quisiera realizar el siguiente pedido:\n\n`;
    mensaje += lineas.join('\n');
    mensaje += `\n\n*Total estimado:* S/ ${this.totalPrecio().toFixed(2)}`;

    if (nombreCliente.trim()) {
      mensaje += `\n*Cliente:* ${nombreCliente.trim()}`;
    }
    if (notas.trim()) {
      mensaje += `\n*Nota / Entrega:* ${notas.trim()}`;
    }

    return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
  }
}
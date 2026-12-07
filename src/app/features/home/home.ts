import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';

import { Producto } from '../../core/models/producto';
import { ProductosService } from '../../core/services/productos';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent {
  productosService = inject(ProductosService);

  // Filtra los productos marcados como "destacado" (máximo 6 en portada)
  productosDestacados = computed(() => {
    const todos = this.productosService.productos();
    const destacados = todos.filter(p => p.destacado);
    return (destacados.length > 0 ? destacados : todos).slice(0, 6);
  });

  // Razas icónicas de referencia visual para la portada
  razasDestacadas = [
    {
      nombre: 'Brahma',
      etiqueta: 'Gigante dócil',
      descripcion: 'Aves de gran porte, plumaje abundante en patas y temperamento extremadamente tranquilo.',
      icono: 'bi-award'
    },
    {
      nombre: 'Silkie (Sedosa)',
      etiqueta: 'Ornamental y maternal',
      descripcion: 'Plumaje suave similar al algodón, piel oscura y excelente instinto maternal.',
      icono: 'bi-stars'
    },
    {
      nombre: 'Ponedoras',
      etiqueta: 'Alta postura',
      descripcion: 'Líneas seleccionadas (Isa Brown, Lohmann) ideales para producción constante de huevos frescos.',
      icono: 'bi-egg-fried'
    }
  ];

  // Enlace directo de consulta por WhatsApp (puedes cambiar el número luego)
  generarLinkWhatsApp(producto: Producto): string {
    const telefono = '51999000000';
    const texto = `Hola Avícola El Roble, me interesa consultar disponibilidad de: ${producto.nombre} (${producto.raza}).`;
    return `https://wa.me/${telefono}?text=${encodeURIComponent(texto)}`;
  }
}
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaProducto, Producto } from '../../core/models/producto';
import { ProductosService } from '../../core/services/productos';
import { CarritoService } from '../../core/services/carrito.service';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class CatalogoComponent implements OnInit {
  productosService = inject(ProductosService);
  carritoService = inject(CarritoService);
  private route = inject(ActivatedRoute);

  // Signals de filtro
  categoriaSeleccionada = signal<string>('todas');
  razaSeleccionada = signal<string>('todas');
  busqueda = signal<string>('');
  ordenPrecio = signal<'recientes' | 'menor' | 'mayor'>('recientes');
  soloDisponibles = signal<boolean>(false);

  // Producto seleccionado para el modal de detalle
  productoDetalle = signal<Producto | null>(null);
  cantidadModal = signal<number>(1);

  categorias: { valor: string; etiqueta: string; icono: string }[] = [
    { valor: 'todas', etiqueta: 'Todo', icono: 'bi-grid' },
    { valor: 'gallinas', etiqueta: 'Gallinas', icono: 'bi-feather' },
    { valor: 'polluelos', etiqueta: 'Polluelos', icono: 'bi-heart-pulse' },
    { valor: 'huevos', etiqueta: 'Huevos', icono: 'bi-egg' },
    { valor: 'accesorios', etiqueta: 'Accesorios', icono: 'bi-box-seam' }
  ];

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const cat = params.get('categoria');
      const validas: CategoriaProducto[] = ['gallinas', 'polluelos', 'huevos', 'accesorios'];
      if (cat && validas.includes(cat as CategoriaProducto)) {
        this.categoriaSeleccionada.set(cat);
      } else {
        this.categoriaSeleccionada.set('todas');
      }
      this.razaSeleccionada.set('todas');
    });
  }

  razasDisponibles = computed(() => {
    const cat = this.categoriaSeleccionada();
    const base = cat === 'todas'
      ? this.productosService.productos()
      : this.productosService.productos().filter(p => p.categoria === cat);

    const razas = new Set(base.map(p => p.raza.trim()).filter(Boolean));
    return Array.from(razas).sort();
  });

  productosFiltrados = computed(() => {
    let lista = [...this.productosService.productos()];

    const cat = this.categoriaSeleccionada();
    if (cat !== 'todas') {
      lista = lista.filter(p => p.categoria === cat);
    }

    const raza = this.razaSeleccionada();
    if (raza !== 'todas') {
      lista = lista.filter(p => p.raza.toLowerCase() === raza.toLowerCase());
    }

    if (this.soloDisponibles()) {
      lista = lista.filter(p => p.stock > 0);
    }

    const texto = this.busqueda().trim().toLowerCase();
    if (texto) {
      lista = lista.filter(p =>
        p.nombre.toLowerCase().includes(texto) ||
        p.raza.toLowerCase().includes(texto) ||
        p.descripcion.toLowerCase().includes(texto)
      );
    }

    const orden = this.ordenPrecio();
    if (orden === 'menor') {
      lista.sort((a, b) => a.precio - b.precio);
    } else if (orden === 'mayor') {
      lista.sort((a, b) => b.precio - a.precio);
    }

    return lista;
  });

  limpiarFiltros(): void {
    this.categoriaSeleccionada.set('todas');
    this.razaSeleccionada.set('todas');
    this.busqueda.set('');
    this.ordenPrecio.set('recientes');
    this.soloDisponibles.set(false);
  }

  abrirDetalle(producto: Producto): void {
    this.productoDetalle.set(producto);
    this.cantidadModal.set(1);
  }

  cambiarCantidadModal(delta: number, stockMaximo: number): void {
    const siguiente = this.cantidadModal() + delta;
    if (siguiente >= 1 && siguiente <= stockMaximo) {
      this.cantidadModal.set(siguiente);
    }
  }

  agregarDesdeModal(producto: Producto): void {
    this.carritoService.agregar(producto, this.cantidadModal());
    this.cantidadModal.set(1);
  }

  generarLinkWhatsApp(producto: Producto): string {
    const telefono = '51999000000';
    const texto = `Hola Avícola El Roble, quisiera consultar por: ${producto.nombre} (Raza: ${producto.raza}, Categoría: ${producto.categoria}).`;
    return `https://wa.me/${telefono}?text=${encodeURIComponent(texto)}`;
  }
}
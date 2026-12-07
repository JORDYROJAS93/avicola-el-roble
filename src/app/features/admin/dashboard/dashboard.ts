import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CategoriaProducto, Producto } from '../../../core/models/producto';
import { AuthService } from '../../../core/services/auth';
import { ProductosService } from '../../../core/services/productos';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CurrencyPipe ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent {
  authService = inject(AuthService);
  productosService = inject(ProductosService);
  private fb = inject(FormBuilder);

  // Estado UI
  guardando = signal<boolean>(false);
  editandoId = signal<string | null>(null);
  filtroTexto = signal<string>('');
  filtroCategoria = signal<string>('todas');
  alerta = signal<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  // Sugerencias rápidas de razas comunes
  razasSugeridas = [
    'Brahma Armiñada',
    'Brahma Perdiz',
    'Silkie (Sedosa del Japón)',
    'Ponedora Isa Brown',
    'Ponedora Lohmann',
    'Ameraucana',
    'Orpington',
    'Criolla Mejorada'
  ];

  productoForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    raza: ['', [Validators.required]],
    categoria: ['gallinas' as CategoriaProducto, [Validators.required]],
    precio: [0, [Validators.required, Validators.min(0.5)]],
    stock: [1, [Validators.required, Validators.min(0)]],
    edad: [''],
    sexo: ['Hembra' as 'Hembra' | 'Macho' | 'Sin sexar' | 'No aplica'],
    descripcion: ['', [Validators.required, Validators.minLength(10)]],
    imagenUrl: [''],
    destacado: [false]
  });

  // Estadísticas rápidas
  resumen = computed(() => {
    const lista = this.productosService.productos();
    return {
      total: lista.length,
      disponibles: lista.filter(p => p.stock > 0).length,
      agotados: lista.filter(p => p.stock === 0).length,
      destacados: lista.filter(p => p.destacado).length
    };
  });

  // Lista filtrada para la tabla
  productosTabla = computed(() => {
    let lista = this.productosService.productos();
    const cat = this.filtroCategoria();
    const texto = this.filtroTexto().trim().toLowerCase();

    if (cat !== 'todas') {
      lista = lista.filter(p => p.categoria === cat);
    }

    if (texto) {
      lista = lista.filter(p =>
        p.nombre.toLowerCase().includes(texto) ||
        p.raza.toLowerCase().includes(texto)
      );
    }

    return lista;
  });

  mostrarAlerta(tipo: 'success' | 'danger', texto: string): void {
    this.alerta.set({ tipo, texto });
    setTimeout(() => this.alerta.set(null), 4000);
  }

  prepararNuevo(): void {
    this.editandoId.set(null);
    this.productoForm.reset({
      nombre: '',
      raza: '',
      categoria: 'gallinas',
      precio: 0,
      stock: 1,
      edad: '',
      sexo: 'Hembra',
      descripcion: '',
      imagenUrl: '',
      destacado: false
    });
  }

  cargarParaEditar(producto: Producto): void {
    if (!producto.id) return;
    this.editandoId.set(producto.id);
    this.productoForm.patchValue({
      nombre: producto.nombre,
      raza: producto.raza,
      categoria: producto.categoria,
      precio: producto.precio,
      stock: producto.stock,
      edad: producto.edad ?? '',
      sexo: producto.sexo ?? 'No aplica',
      descripcion: producto.descripcion,
      imagenUrl: producto.imagenUrl ?? '',
      destacado: producto.destacado
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async guardarProducto(): Promise<void> {
    if (this.productoForm.invalid || !this.authService.isAdmin()) {
      this.productoForm.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    const datos = this.productoForm.getRawValue();

    try {
      const idActual = this.editandoId();
      if (idActual) {
        await this.productosService.actualizarProducto(idActual, datos);
        this.mostrarAlerta('success', 'Producto actualizado correctamente.');
      } else {
        await this.productosService.crearProducto(datos);
        this.mostrarAlerta('success', 'Producto creado y publicado en la tienda.');
      }
      this.prepararNuevo();
    } catch (error) {
      console.error(error);
      this.mostrarAlerta('danger', 'No se pudo guardar en Firestore. Verifica tus permisos de administrador.');
    } finally {
      this.guardando.set(false);
    }
  }

  async alternarDestacado(producto: Producto): Promise<void> {
    if (!producto.id || !this.authService.isAdmin()) return;
    try {
      await this.productosService.actualizarProducto(producto.id, {
        destacado: !producto.destacado
      });
    } catch {
      this.mostrarAlerta('danger', 'No se pudo actualizar el estado destacado.');
    }
  }

  async eliminarProducto(producto: Producto): Promise<void> {
    if (!producto.id || !this.authService.isAdmin()) return;
    const confirmar = confirm(`¿Seguro que deseas eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`);
    if (!confirmar) return;

    try {
      await this.productosService.eliminarProducto(producto.id);
      if (this.editandoId() === producto.id) {
        this.prepararNuevo();
      }
      this.mostrarAlerta('success', 'Producto eliminado correctamente.');
    } catch {
      this.mostrarAlerta('danger', 'Error al eliminar el producto.');
    }
  }
}
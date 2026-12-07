export type CategoriaProducto = 'gallinas' | 'polluelos' | 'huevos' | 'accesorios';

export interface Producto {
  id?: string;
  nombre: string;              // Ej: "Gallina Brahma Armiñada", "Docena Huevos Fértiles Silkie"
  raza: string;                // Ej: "Brahma", "Silkie (Sedosa)", "Isa Brown", "Ameraucana"
  categoria: CategoriaProducto;
  precio: number;
  stock: number;
  edad?: string;               // Ej: "6 meses (Iniciando postura)", "3 días", "N/A"
  sexo?: 'Hembra' | 'Macho' | 'Sin sexar' | 'No aplica';
  descripcion: string;
  imagenUrl: string;
  destacado: boolean;          // Para mostrar en la página principal (Home)
  fechaCreacion?: number;
}
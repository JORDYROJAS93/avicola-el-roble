import { Injectable, signal } from '@angular/core';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';
import { environment } from '../../../environments/environment';
import { Producto } from '../models/producto';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {
  private app = getApps().length ? getApp() : initializeApp(environment.firebase);
  private db = getFirestore(this.app);
  private productosRef = collection(this.db, 'productos');

  productos = signal<Producto[]>([]);
  cargando = signal<boolean>(true);

  constructor() {
    this.escucharProductos();
  }

  private escucharProductos(): void {
    const q = query(this.productosRef, orderBy('fechaCreacion', 'desc'));
    onSnapshot(
      q,
      (snapshot) => {
        const lista: Producto[] = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...(documento.data() as Omit<Producto, 'id'>)
        }));
        this.productos.set(lista);
        this.cargando.set(false);
      },
      (error) => {
        console.error('Error escuchando productos en Firestore:', error);
        this.cargando.set(false);
      }
    );
  }

  async crearProducto(producto: Omit<Producto, 'id'>): Promise<void> {
    await addDoc(this.productosRef, {
      ...producto,
      fechaCreacion: Date.now()
    });
  }

  async actualizarProducto(id: string, cambios: Partial<Producto>): Promise<void> {
    const docRef = doc(this.db, 'productos', id);
    await updateDoc(docRef, cambios);
  }

  async eliminarProducto(id: string): Promise<void> {
    const docRef = doc(this.db, 'productos', id);
    await deleteDoc(docRef);
  }
}
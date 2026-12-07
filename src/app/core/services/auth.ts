import { Injectable, computed, signal } from '@angular/core';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private app = getApps().length ? getApp() : initializeApp(environment.firebase);
  private auth = getAuth(this.app);
  private db = getFirestore(this.app);
  private provider = new GoogleAuthProvider();

  currentUser = signal<User | null>(null);
  isAdmin = signal<boolean>(false);
  authReady = signal<boolean>(false);

  isLoggedIn = computed(() => this.currentUser() !== null);

  constructor() {
    onAuthStateChanged(this.auth, async (user) => {
      this.currentUser.set(user);
      if (user?.uid) {
        const esAdmin = await this.verificarRolAdmin(user.uid);
        this.isAdmin.set(esAdmin);
      } else {
        this.isAdmin.set(false);
      }
      this.authReady.set(true);
    });
  }

  private async verificarRolAdmin(uid: string): Promise<boolean> {
    try {
      const adminDocRef = doc(this.db, 'admins', uid);
      const adminSnap = await getDoc(adminDocRef);
      return adminSnap.exists() && adminSnap.data()?.['activo'] !== false;
    } catch {
      return false;
    }
  }

  async loginWithGoogle(): Promise<User | null> {
    const credential = await signInWithPopup(this.auth, this.provider);
    this.currentUser.set(credential.user);
    if (credential.user?.uid) {
      const esAdmin = await this.verificarRolAdmin(credential.user.uid);
      this.isAdmin.set(esAdmin);
    }
    return credential.user;
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
    this.currentUser.set(null);
    this.isAdmin.set(false);
  }
}
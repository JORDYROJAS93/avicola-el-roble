import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home';
import { CatalogoComponent } from './features/catalogo/catalogo';
import { AboutComponent } from './features/about/about';
import { LoginComponent } from './features/login/login';
import { DashboardComponent } from './features/admin/dashboard/dashboard';
import { adminGuard } from './core/guards/admin-guard';


export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'catalogo', component: CatalogoComponent },
  { path: 'catalogo/:categoria', component: CatalogoComponent },
  { path: 'nosotros', component: AboutComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'admin',
    component: DashboardComponent,
    canActivate: [adminGuard]
  },
  { path: '**', redirectTo: '' }
];
import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const DRIVER_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/driver-login/driver-login').then((m) => m.DriverLogin),
  },
  {
    path: 'ruta',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/route-sheet/route-sheet').then((m) => m.RouteSheet),
  },
  {
    path: 'entrega/:stopId',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/delivery-action/delivery-action').then((m) => m.DeliveryAction),
  },
];

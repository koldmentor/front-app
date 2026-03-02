import { Routes } from '@angular/router';

export const CLIENT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/client-login/client-login').then((m) => m.ClientLogin),
  },
  {
    path: 'pedidos',
    loadComponent: () => import('./pages/my-orders/my-orders').then((m) => m.MyOrders),
  },
  {
    path: 'tracking/:idPedido',
    loadComponent: () =>
      import('./pages/tracking-dashboard/tracking-dashboard').then((m) => m.TrackingDashboard),
  },
];

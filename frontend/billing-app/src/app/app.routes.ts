import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Dashboard } from './dashboard/dashboard';
import { Billing } from './billing/billing';
import { Products } from './products/products';
import { History } from './history/history';
import { Settings } from './settings/settings';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'dashboard', component: Dashboard },
  { path: 'billing', component: Billing },
  { path: 'products', component: Products },
  { path: 'history', component: History },
  { path: 'settings', component: Settings },
  { path: '**', redirectTo: '/login' }
];

import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { roleGuard } from './core/role.guard';

export const routes: Routes = [
	{ path: '', redirectTo: 'login', pathMatch: 'full' },
	{
		path: 'login',
		loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
	},
	{
		path: 'dashboard',
		loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
		canMatch: [authGuard],
		children: [
			{
				path: 'cooperatives',
				loadComponent: () => import('./pages/admin/cooperatives/cooperatives.component').then((m) => m.CooperativesComponent),
				canMatch: [roleGuard(['admin','superadmin'])],
			},
			{
				path: 'buses',
				loadComponent: () => import('./pages/admin/buses/buses.component').then((m) => m.BusesComponent),
				canMatch: [roleGuard(['admin','superadmin'])],
			},
			{
				path: 'frequencies',
				loadComponent: () => import('./pages/admin/frequencies/frequencies.component').then((m) => m.FrequenciesComponent),
				canMatch: [roleGuard(['admin','superadmin'])],
			},
			{
				path: 'route-sheet',
				loadComponent: () => import('./pages/admin/route-sheet/route-sheet.component').then((m) => m.RouteSheetComponent),
				canMatch: [roleGuard(['admin','superadmin'])],
			},
		],
	},
	{ path: '**', redirectTo: 'login' },
];

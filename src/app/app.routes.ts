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
				path: '',
				loadComponent: () => import('./pages/dashboard/dashboard-home/dashboard-home.component').then((m) => m.DashboardHomeComponent),
			},
			{
				path: 'cooperatives',
				loadComponent: () => import('./pages/admin/cooperatives/cooperatives.component').then((m) => m.CooperativesComponent),
				canMatch: [roleGuard(['admin', 'superadmin'])],
			},
			{
				path: 'buses',
				loadComponent: () => import('./pages/admin/buses/buses.component').then((m) => m.BusesComponent),
				canMatch: [roleGuard(['admin', 'superadmin'])],
			},
			{
				path: 'frequencies',
				loadComponent: () => import('./pages/admin/frequencies/frequencies.component').then((m) => m.FrequenciesComponent),
				canMatch: [roleGuard(['admin', 'superadmin'])],
			},
			{
				path: 'route-sheet',
				loadComponent: () => import('./pages/admin/route-sheet/route-sheet.component').then((m) => m.RouteSheetComponent),
				canMatch: [roleGuard(['admin', 'superadmin'])],
			},
			{
				path: 'ticket-sales',
				loadComponent: () => import('./pages/admin/ticket-sales/ticket-sales.component').then((m) => m.TicketSalesComponent),
				canMatch: [roleGuard(['clerk', 'admin', 'superadmin'])],
			},
			{
				path: 'ticket-sales',
				loadComponent: () => import('./pages/admin/ticket-sales/ticket-sales.component').then((m) => m.TicketSalesComponent),
			},
			{
				path: 'users',
				loadComponent: () => import('./pages/admin/users/users.component').then((m) => m.UsersComponent),
				canMatch: [roleGuard(['superadmin'])],
			},
			{
				path: 'settings',
				loadComponent: () => import('./pages/admin/settings/settings.component').then((m) => m.SettingsComponent),
			},
		],
	},
	{ path: '**', redirectTo: 'login' },
];

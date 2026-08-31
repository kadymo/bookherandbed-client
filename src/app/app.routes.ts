import { Routes } from '@angular/router';
import { HomePageComponent } from './features/home/home-page.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { ReservationSummaryComponent } from './features/reservation/reservation-summary.component';
import { ProfileComponent } from './features/profile/profile.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'hotel/:id', component: HomePageComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'reservation-summary', component: ReservationSummaryComponent },
  { path: 'profile', component: ProfileComponent },
  {
    path: 'history',
    loadComponent: () =>
      import('./features/reservation/history/history.component').then(
        (m) => m.ReservationHistoryComponent,
      ),
  },
  { path: '**', redirectTo: '' },
];

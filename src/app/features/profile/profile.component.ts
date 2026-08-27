import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideUser,
  lucideMail,
  lucideShieldCheck,
  lucideLogOut,
  lucideLayoutDashboard,
  lucideChevronRight,
  lucideCircleCheck,
  lucideHotel,
  lucideArrowLeft,
} from '@ng-icons/lucide';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, NgIcon],
  providers: [
    provideIcons({
      lucideUser,
      lucideMail,
      lucideShieldCheck,
      lucideLogOut,
      lucideLayoutDashboard,
      lucideChevronRight,
      lucideCircleCheck,
      lucideHotel,
      lucideArrowLeft,
    }),
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {
  private authService = inject(AuthService);
  public router = inject(Router);

  readonly currentUser = this.authService.currentUser;
  readonly isAuthenticated = this.authService.isAuthenticated;

  activeTab = signal<'profile'>('profile');

  logout(): void {
    this.authService.logout();
  }

  goToHome(): void {
    this.router.navigate(['/']);
  }
}

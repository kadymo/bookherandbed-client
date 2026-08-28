import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideLogIn,
  lucideUserPlus,
  lucideLogOut,
  lucideUser,
  lucideHotel,
  lucideMenu,
  lucideX,
} from '@ng-icons/lucide';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, NgIcon],
  providers: [
    provideIcons({
      lucideLogIn,
      lucideUserPlus,
      lucideLogOut,
      lucideUser,
      lucideHotel,
      lucideMenu,
      lucideX,
    }),
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  readonly authService = inject(AuthService);
  private router = inject(Router);

  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly currentUser = this.authService.currentUser;

  // Estado do menu mobile
  readonly isMenuOpen = signal<boolean>(false);

  toggleMenu(): void {
    this.isMenuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  goToLogin(): void {
    this.closeMenu();
    this.router.navigate(['/login']);
  }

  goToRegister(): void {
    this.closeMenu();
    this.router.navigate(['/register']);
  }

  logout(): void {
    this.closeMenu();
    this.authService.logout();
  }
}

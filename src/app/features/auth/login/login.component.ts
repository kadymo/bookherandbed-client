import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideMail,
  lucideLock,
  lucideLogIn,
  lucideCircleAlert,
} from '@ng-icons/lucide';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIcon],
  providers: [
    provideIcons({ lucideMail, lucideLock, lucideLogIn, lucideCircleAlert }),
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  public route = inject(ActivatedRoute);

  readonly isLoading = this.authService.isLoading;
  readonly backendError = signal<string | null>(null);
  readonly isSubmitted = signal<boolean>(false);

  readonly loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(
      field &&
      field.invalid &&
      (field.dirty || field.touched || this.isSubmitted())
    );
  }

  getFieldError(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) {
      return fieldName === 'email'
        ? 'E-mail é obrigatório.'
        : 'Senha é obrigatória.';
    }
    if (field.errors['email']) {
      return 'Informe um e-mail válido.';
    }
    if (field.errors['minlength']) {
      return `A senha deve ter pelo menos ${field.errors['minlength'].requiredLength} caracteres.`;
    }
    return 'Campo inválido.';
  }

  onSubmit(): void {
    this.isSubmitted.set(true);
    this.backendError.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.value;

    this.authService.login({ email, password }).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err: Error) => {
        this.backendError.set(err.message || 'Erro ao efetuar login.');
      },
    });
  }
}

import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideUser,
  lucideMail,
  lucideLock,
  lucideUserPlus,
  lucideCircleAlert,
} from '@ng-icons/lucide';

function passwordMatchValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  if (password && confirmPassword && password !== confirmPassword) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIcon],
  providers: [
    provideIcons({
      lucideUser,
      lucideMail,
      lucideLock,
      lucideUserPlus,
      lucideCircleAlert,
    }),
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  public route = inject(ActivatedRoute);

  readonly isLoading = this.authService.isLoading;
  readonly backendError = signal<string | null>(null);
  readonly isSubmitted = signal<boolean>(false);

  readonly registerForm: FormGroup = this.fb.group(
    {
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(30),
        ],
      ],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator },
  );

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    const isMismatch =
      fieldName === 'confirmPassword' &&
      this.registerForm.hasError('passwordMismatch');
    return !!(
      (field &&
        field.invalid &&
        (field.dirty || field.touched || this.isSubmitted())) ||
      (isMismatch && (field?.dirty || field?.touched || this.isSubmitted()))
    );
  }

  getFieldError(fieldName: string): string {
    const field = this.registerForm.get(fieldName);

    if (
      fieldName === 'confirmPassword' &&
      this.registerForm.hasError('passwordMismatch') &&
      (field?.dirty || field?.touched || this.isSubmitted())
    ) {
      return 'As senhas não coincidem.';
    }

    if (!field || !field.errors) return '';

    if (field.errors['required']) {
      switch (fieldName) {
        case 'username':
          return 'Nome de usuário é obrigatório.';
        case 'email':
          return 'E-mail é obrigatório.';
        case 'password':
          return 'Senha é obrigatória.';
        case 'confirmPassword':
          return 'Confirmação de senha é obrigatória.';
      }
    }
    if (field.errors['minlength']) {
      return `Deve ter pelo menos ${field.errors['minlength'].requiredLength} caracteres.`;
    }
    if (field.errors['maxlength']) {
      return `Deve ter no máximo ${field.errors['maxlength'].requiredLength} caracteres.`;
    }
    if (field.errors['email']) {
      return 'Informe um e-mail válido.';
    }
    return 'Campo inválido.';
  }

  onSubmit(): void {
    this.isSubmitted.set(true);
    this.backendError.set(null);

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { username, email, password } = this.registerForm.value;

    this.authService.register({ username, email, password }).subscribe({
      next: () => {
        this.authService.login({ email, password }).subscribe({
          next: () => {
            const returnUrl =
              this.route.snapshot.queryParams['returnUrl'] || '/';
            this.router.navigateByUrl(returnUrl);
          },
          error: () => this.router.navigate(['/login']),
        });
      },
      error: (err: Error) => {
        this.backendError.set(err.message || 'Erro ao efetuar cadastro.');
      },
    });
  }
}

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate form fields', () => {
    expect(component.loginForm.valid).toBeFalse();

    component.loginForm.controls['email'].setValue('invalid-email');
    component.loginForm.controls['password'].setValue('123');

    expect(component.isFieldInvalid('email')).toBeFalse(); // Not touched yet
    component.loginForm.markAllAsTouched();
    expect(component.isFieldInvalid('email')).toBeTrue();
    expect(component.getFieldError('email')).toContain('válido');

    component.loginForm.controls['email'].setValue('user@example.com');
    component.loginForm.controls['password'].setValue('password123');
    expect(component.loginForm.valid).toBeTrue();
  });
});

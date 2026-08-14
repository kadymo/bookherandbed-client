import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LoginComponent } from './login.component';
import { API_URL } from '../../../core/constants/api.constants';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const profileReqs = httpMock.match(`${API_URL}/auth/profile`);
    profileReqs.forEach((req) => req.flush(null));
  });

  afterEach(() => {
    httpMock.verify();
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

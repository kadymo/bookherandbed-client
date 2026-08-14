import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { API_URL } from '../constants/api.constants';
import { UserRole } from '../models/user.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;

  const mockUser = {
    id: '123',
    username: 'john',
    email: 'john@test.com',
    role: UserRole.USER,
  };

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: routerSpy }
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    // Flush initial restoreSession profile request triggered by constructor
    const profileReqs = httpMock.match(`${API_URL}/auth/profile`);
    profileReqs.forEach((req) => req.flush(null));
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created with initial unauthenticated state', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.isLoading()).toBeFalse();
  });

  it('should set session and signals on successful login', () => {
    service.login({ email: 'john@test.com', password: 'password123' }).subscribe((res) => {
      expect(res.user).toEqual(mockUser);
    });

    const req = httpMock.expectOne(`${API_URL}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({ user: mockUser });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.currentUser()?.username).toBe('john');
    expect(service.currentUser()?.email).toBe('john@test.com');
  });

  it('should handle login error and update authError signal', () => {
    service.login({ email: 'wrong@test.com', password: 'wrongpassword' }).subscribe({
      next: () => fail('Should have failed with 401'),
      error: (err) => {
        expect(err.message).toContain('Invalid credentials');
      }
    });

    const req = httpMock.expectOne(`${API_URL}/auth/login`);
    req.flush({ message: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.authError()).toContain('Invalid credentials');
  });

  it('should clear session on logout', () => {
    service.login({ email: 'john@test.com', password: 'password123' }).subscribe();
    httpMock.expectOne(`${API_URL}/auth/login`).flush({ user: mockUser });

    expect(service.isAuthenticated()).toBeTrue();

    service.logout();

    const logoutReq = httpMock.expectOne(`${API_URL}/auth/logout`);
    expect(logoutReq.request.method).toBe('POST');
    logoutReq.flush({});

    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});

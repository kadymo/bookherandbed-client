import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { API_URL } from '../constants/api.constants';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    localStorage.clear();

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
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created with initial unauthenticated state', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.token()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.isLoading()).toBeFalse();
  });

  it('should set session and signals on successful login', () => {
    // Header.Payload.Signature for sub=123, username=john, email=john@test.com, role=user
    const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJ1c2VybmFtZSI6ImpvaG4iLCJlbWFpbCI6ImpvaG5AdGVzdC5jb20iLCJyb2xlIjoidXNlciJ9.signature';

    service.login({ email: 'john@test.com', password: 'password123' }).subscribe((res) => {
      expect(res.access_token).toBe(fakeToken);
    });

    const req = httpMock.expectOne(`${API_URL}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({ access_token: fakeToken });

    expect(service.token()).toBe(fakeToken);
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.currentUser()?.username).toBe('john');
    expect(service.currentUser()?.email).toBe('john@test.com');
  });

  it('should handle login error and update authError signal', () => {
    service.login({ email: 'wrong@test.com', password: 'wrongpassword' }).subscribe({
      next: () => fail('Should have failed with 401'),
      error: (err) => {
        expect(err.message).toContain('incorretos');
      }
    });

    const req = httpMock.expectOne(`${API_URL}/auth/login`);
    req.flush({ message: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.authError()).toContain('incorretos');
  });

  it('should clear session on logout', () => {
    const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJ1c2VybmFtZSI6ImpvaG4iLCJlbWFpbCI6ImpvaG5AdGVzdC5jb20iLCJyb2xlIjoidXNlciJ9.signature';

    service.login({ email: 'john@test.com', password: 'password123' }).subscribe();
    httpMock.expectOne(`${API_URL}/auth/login`).flush({ access_token: fakeToken });

    expect(service.isAuthenticated()).toBeTrue();

    service.logout();

    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});

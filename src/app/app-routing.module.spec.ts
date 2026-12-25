import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes as appRoutes } from './app.routes';

describe('application routes', () => {
  it('redirects unknown paths to the login route', async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes)],
    }).compileComponents();

    const configuredRoutes = TestBed.inject(Router).config;
    const fallback = configuredRoutes.find((route) => route.path === '**');

    expect(configuredRoutes.some((route) => route.path === 'login')).toBeTrue();
    expect(fallback?.redirectTo).toBe('login');
  });
});
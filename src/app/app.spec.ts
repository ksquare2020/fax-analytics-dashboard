import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';
import { routes } from './app.routes';
import { DashboardComponent } from './features/dashboard/dashboard.component';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should redirect the root path to dashboard', async () => {
    const harness = await RouterTestingHarness.create('/');
    await harness.navigateByUrl('/', DashboardComponent);
    expect(harness.routeNativeElement?.textContent).toContain('Real-time document processing dashboard');
  });
});

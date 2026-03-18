import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { vi } from 'vitest';

import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DashboardService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch realtime metrics', () => {
    let response: unknown;

    service.getRealtimeMetrics().subscribe((value) => {
      response = value;
    });

    const request = httpMock.expectOne('/api/metrics/realtime');
    expect(request.request.method).toBe('GET');
    request.flush({
      totalFaxes: 120,
      successCount: 112,
      failureCount: 8,
      avgProcessingTime: 3.8,
      lastUpdated: '2026-03-18T10:00:00Z',
    });

    expect(response).toEqual({
      totalFaxes: 120,
      successCount: 112,
      failureCount: 8,
      avgProcessingTime: 3.8,
      lastUpdated: '2026-03-18T10:00:00Z',
    });
  });

  it('should poll dashboard data on the provided interval', async () => {
    vi.useFakeTimers();
    const emissions: unknown[] = [];
    const subscription = service.watchDashboard(5000).subscribe((value) => emissions.push(value));

    expect(emissions[0]).toEqual({
      loading: true,
      data: null,
      error: null,
      usingMockData: false,
    });

    await vi.advanceTimersByTimeAsync(0);

    httpMock.expectOne('/api/metrics/realtime').flush({
      totalFaxes: 80,
      successCount: 78,
      failureCount: 2,
      avgProcessingTime: 2.4,
      lastUpdated: '2026-03-18T10:00:00Z',
    });
    httpMock.expectOne('/api/metrics/hourly').flush([
      {
        label: '09:00',
        timestamp: '2026-03-18T09:00:00Z',
        totalFaxes: 18,
        successCount: 17,
        failureCount: 1,
        avgProcessingTime: 2.1,
      },
    ]);

    await vi.advanceTimersByTimeAsync(5000);

    httpMock.expectOne('/api/metrics/realtime').flush({
      totalFaxes: 90,
      successCount: 87,
      failureCount: 3,
      avgProcessingTime: 2.9,
      lastUpdated: '2026-03-18T10:05:00Z',
    });
    httpMock.expectOne('/api/metrics/hourly').flush([
      {
        label: '10:00',
        timestamp: '2026-03-18T10:00:00Z',
        totalFaxes: 20,
        successCount: 18,
        failureCount: 2,
        avgProcessingTime: 2.7,
      },
    ]);

    expect(emissions.length).toBe(3);
    expect(emissions[1]).toEqual({
      loading: false,
      data: {
        metrics: {
          totalFaxes: 80,
          successCount: 78,
          failureCount: 2,
          avgProcessingTime: 2.4,
          lastUpdated: '2026-03-18T10:00:00Z',
        },
        trend: [
          {
            label: '09:00',
            timestamp: '2026-03-18T09:00:00Z',
            totalFaxes: 18,
            successCount: 17,
            failureCount: 1,
            avgProcessingTime: 2.1,
          },
        ],
      },
      error: null,
      usingMockData: false,
    });
    expect(emissions[2]).toEqual({
      loading: false,
      data: {
        metrics: {
          totalFaxes: 90,
          successCount: 87,
          failureCount: 3,
          avgProcessingTime: 2.9,
          lastUpdated: '2026-03-18T10:05:00Z',
        },
        trend: [
          {
            label: '10:00',
            timestamp: '2026-03-18T10:00:00Z',
            totalFaxes: 20,
            successCount: 18,
            failureCount: 2,
            avgProcessingTime: 2.7,
          },
        ],
      },
      error: null,
      usingMockData: false,
    });

    subscription.unsubscribe();
    vi.useRealTimers();
  });

  it('should fall back to mock data when the API fails', async () => {
    vi.useFakeTimers();
    const emissions: unknown[] = [];
    const subscription = service.watchDashboard(5000).subscribe((value) => emissions.push(value));

    await vi.advanceTimersByTimeAsync(0);

    httpMock.expectOne('/api/metrics/realtime').flush('failed', { status: 500, statusText: 'Server Error' });
    httpMock.match('/api/metrics/hourly');

    const fallbackState = emissions[1] as { loading: boolean; error: string; usingMockData: boolean; data: { metrics: { totalFaxes: number } } };
    expect(fallbackState.loading).toBe(false);
    expect(fallbackState.error).toBe('Live metrics API is unavailable, so demo data is being shown.');
    expect(fallbackState.usingMockData).toBe(true);
    expect(fallbackState.data.metrics.totalFaxes).toBe(1248);

    subscription.unsubscribe();
    vi.useRealTimers();
  });
});

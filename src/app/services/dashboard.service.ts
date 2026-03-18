import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of, startWith, switchMap, timer } from 'rxjs';

import {
  DashboardMetrics,
  DashboardSnapshot,
  DashboardViewState,
  TimeSeriesPoint,
} from '../models/dashboard.models';

const DASHBOARD_POLL_INTERVAL_MS = 10000;
const MOCK_LAST_UPDATED = '2026-03-18T15:45:00Z';

const MOCK_DASHBOARD_SNAPSHOT: DashboardSnapshot = {
  metrics: {
    totalFaxes: 1248,
    successCount: 1196,
    failureCount: 52,
    avgProcessingTime: 3.4,
    lastUpdated: MOCK_LAST_UPDATED,
    recentFailures: [
      {
        id: 'fail-1001',
        documentName: 'Referral-8831.tif',
        reason: 'Barcode extraction failed',
        failedAt: '2026-03-18T15:42:00Z',
      },
      {
        id: 'fail-1002',
        documentName: 'Claim-2048.pdf',
        reason: 'OCR timeout',
        failedAt: '2026-03-18T15:40:00Z',
      },
      {
        id: 'fail-1003',
        documentName: 'Lab-Results-778.pdf',
        reason: 'Unsupported page rotation',
        failedAt: '2026-03-18T15:37:00Z',
      },
    ],
  },
  trend: [
    { label: '09:00', timestamp: '2026-03-18T09:00:00Z', totalFaxes: 112, successCount: 108, failureCount: 4, avgProcessingTime: 3.1 },
    { label: '10:00', timestamp: '2026-03-18T10:00:00Z', totalFaxes: 145, successCount: 141, failureCount: 4, avgProcessingTime: 3.0 },
    { label: '11:00', timestamp: '2026-03-18T11:00:00Z', totalFaxes: 158, successCount: 151, failureCount: 7, avgProcessingTime: 3.5 },
    { label: '12:00', timestamp: '2026-03-18T12:00:00Z', totalFaxes: 164, successCount: 156, failureCount: 8, avgProcessingTime: 3.8 },
    { label: '13:00', timestamp: '2026-03-18T13:00:00Z', totalFaxes: 171, successCount: 166, failureCount: 5, avgProcessingTime: 3.2 },
    { label: '14:00', timestamp: '2026-03-18T14:00:00Z', totalFaxes: 193, successCount: 185, failureCount: 8, avgProcessingTime: 3.6 },
    { label: '15:00', timestamp: '2026-03-18T15:00:00Z', totalFaxes: 205, successCount: 189, failureCount: 16, avgProcessingTime: 4.1 },
  ],
};

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(HttpClient);

  getRealtimeMetrics(): Observable<DashboardMetrics> {
    return this.http.get<DashboardMetrics>('/api/metrics/realtime');
  }

  getHourlyMetrics(): Observable<TimeSeriesPoint[]> {
    return this.http.get<TimeSeriesPoint[]>('/api/metrics/hourly');
  }

  getDashboardSnapshot(): Observable<DashboardSnapshot> {
    return forkJoin({
      metrics: this.getRealtimeMetrics(),
      trend: this.getHourlyMetrics(),
    });
  }

  watchDashboard(pollIntervalMs = DASHBOARD_POLL_INTERVAL_MS): Observable<DashboardViewState> {
    return timer(0, pollIntervalMs).pipe(
      switchMap(() =>
        this.getDashboardSnapshot().pipe(
          map((data) => ({
            loading: false,
            data,
            error: null,
            usingMockData: false,
          })),
          catchError(() =>
            of({
              loading: false,
              data: MOCK_DASHBOARD_SNAPSHOT,
              error: 'Live metrics API is unavailable, so demo data is being shown.',
              usingMockData: true,
            }),
          ),
        ),
      ),
      startWith({
        loading: true,
        data: null,
        error: null,
        usingMockData: false,
      }),
    );
  }
}

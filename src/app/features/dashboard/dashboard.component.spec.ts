import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { DashboardComponent } from './dashboard.component';
import { DashboardService } from '../../services/dashboard.service';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        {
          provide: DashboardService,
          useValue: {
            watchDashboard: () =>
              of({
                loading: false,
                error: null,
                data: {
                  metrics: {
                    totalFaxes: 142,
                    successCount: 138,
                    failureCount: 4,
                    avgProcessingTime: 4.2,
                    lastUpdated: '2026-03-18T10:00:00Z',
                    recentFailures: [
                      {
                        id: '1',
                        documentName: 'Claim-2487.pdf',
                        reason: 'OCR timeout',
                        failedAt: '2026-03-18T09:58:00Z',
                      },
                    ],
                  },
                  trend: [
                    {
                      label: '09:00',
                      timestamp: '2026-03-18T09:00:00Z',
                      totalFaxes: 20,
                      successCount: 19,
                      failureCount: 1,
                      avgProcessingTime: 4.1,
                    },
                  ],
                },
              }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  it('should render the dashboard heading and KPI cards', () => {
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Real-time document processing dashboard');
    expect(text).toContain('Total faxes');
    expect(text).toContain('142');
    expect(text).toContain('OCR timeout');
  });
});

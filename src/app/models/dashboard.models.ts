export interface FailureRecord {
  id: string;
  documentName: string;
  reason: string;
  failedAt: string;
}

export interface DashboardMetrics {
  totalFaxes: number;
  successCount: number;
  failureCount: number;
  avgProcessingTime: number;
  lastUpdated: string;
  recentFailures?: FailureRecord[];
}

export interface TimeSeriesPoint {
  label: string;
  timestamp: string;
  totalFaxes: number;
  successCount: number;
  failureCount: number;
  avgProcessingTime: number;
}

export interface DashboardSnapshot {
  metrics: DashboardMetrics;
  trend: TimeSeriesPoint[];
}

export interface DashboardViewState {
  loading: boolean;
  data: DashboardSnapshot | null;
  error: string | null;
  usingMockData?: boolean;
}

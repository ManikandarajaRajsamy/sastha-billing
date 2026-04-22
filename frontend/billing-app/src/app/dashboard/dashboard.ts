import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface DashboardSummary {
  total_sales_today: number;
  bills_count: number;
  top_products: Array<{name: string, quantity: number}>;
  average_bill: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  summary = signal<DashboardSummary | null>(null);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit() {
    this.loadDashboardData();
  }

  private async loadDashboardData() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        this.router.navigate(['/login']);
        return;
      }

      const response = await this.http.get<DashboardSummary>(
        'http://localhost:8000/dashboard/summary',
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      ).toPromise();

      this.summary.set(response || null);
    } catch (error: any) {
      if (error.status === 401) {
        this.router.navigate(['/login']);
      } else {
        this.errorMessage.set('Failed to load dashboard data');
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  navigateToBilling() {
    this.router.navigate(['/billing']);
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}

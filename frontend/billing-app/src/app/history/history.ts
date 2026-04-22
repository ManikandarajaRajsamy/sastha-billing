import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface Bill {
  id: number;
  bill_number: string;
  total_amount: number;
  created_at: string;
  staff_username: string;
}

@Component({
  selector: 'app-history',
  imports: [CommonModule],
  templateUrl: './history.html',
  styleUrl: './history.scss',
})
export class History implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  bills = signal<Bill[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit() {
    this.checkAuthAndLoadHistory();
  }

  private async checkAuthAndLoadHistory() {
    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    try {
      // Mock data for now
      this.bills.set([
        {
          id: 1,
          bill_number: '20260422-000001',
          total_amount: 125.50,
          created_at: '2026-04-22T10:30:00',
          staff_username: 'staff'
        },
        {
          id: 2,
          bill_number: '20260422-000002',
          total_amount: 85.00,
          created_at: '2026-04-22T11:15:00',
          staff_username: 'admin'
        }
      ]);
    } catch (error: any) {
      this.errorMessage.set('Failed to load bill history');
    } finally {
      this.isLoading.set(false);
    }
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  reprintBill(bill: Bill) {
    alert(`Reprinting bill ${bill.bill_number}`);
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }
}

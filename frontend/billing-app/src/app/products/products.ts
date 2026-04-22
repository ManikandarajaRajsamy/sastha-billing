import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface Product {
  id: number;
  name: string;
  price: number;
  is_active: boolean;
}

@Component({
  selector: 'app-products',
  imports: [CommonModule],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class Products implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  products = signal<Product[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit() {
    this.checkAuthAndLoadProducts();
  }

  private async checkAuthAndLoadProducts() {
    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    try {
      const response = await this.http.get<Product[]>(
        'http://localhost:8000/products',
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      ).toPromise();

      this.products.set(response || []);
    } catch (error: any) {
      if (error.status === 401) {
        this.router.navigate(['/login']);
      } else {
        this.errorMessage.set('Failed to load products');
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}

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

interface BillItem {
  product: Product;
  quantity: number;
  total: number;
}

@Component({
  selector: 'app-billing',
  imports: [CommonModule],
  templateUrl: './billing.html',
  styleUrl: './billing.scss',
})
export class Billing implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  products = signal<Product[]>([]);
  billItems = signal<BillItem[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit() {
    this.loadProducts();
  }

  private async loadProducts() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        this.router.navigate(['/login']);
        return;
      }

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

  addToBill(product: Product) {
    const existingItem = this.billItems().find(item => item.product.id === product.id);
    if (existingItem) {
      existingItem.quantity++;
      existingItem.total = existingItem.quantity * existingItem.product.price;
      this.billItems.update(items => [...items]);
    } else {
      const newItem: BillItem = {
        product,
        quantity: 1,
        total: product.price
      };
      this.billItems.update(items => [...items, newItem]);
    }
  }

  removeFromBill(productId: number) {
    this.billItems.update(items => items.filter(item => item.product.id !== productId));
  }

  updateQuantity(productId: number, quantity: number) {
    if (quantity <= 0) {
      this.removeFromBill(productId);
      return;
    }

    this.billItems.update(items => {
      return items.map(item => {
        if (item.product.id === productId) {
          item.quantity = quantity;
          item.total = quantity * item.product.price;
        }
        return item;
      });
    });
  }

  getTotalAmount(): number {
    return this.billItems().reduce((total, item) => total + item.total, 0);
  }

  clearBill() {
    this.billItems.set([]);
  }

  printBill() {
    // For now, just log the bill
    console.log('Bill Items:', this.billItems());
    console.log('Total:', this.getTotalAmount());
    alert('Bill printed! (Demo)');
    this.clearBill();
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}

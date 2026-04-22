import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private http = inject(HttpClient);
  private router = inject(Router);

  username = signal('');
  password = signal('');
  isLoading = signal(false);
  errorMessage = signal('');

  async onLogin() {
    if (!this.username() || !this.password()) {
      this.errorMessage.set('Please enter both username and password');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const response = await this.http.post<{access_token: string, token_type: string}>(
        'http://localhost:8000/auth/login',
        {
          username: this.username(),
          password: this.password()
        }
      ).toPromise();

      if (response?.access_token) {
        localStorage.setItem('token', response.access_token);
        this.router.navigate(['/dashboard']);
      }
    } catch (error: any) {
      this.errorMessage.set(error.error?.detail || 'Login failed');
    } finally {
      this.isLoading.set(false);
    }
  }
}

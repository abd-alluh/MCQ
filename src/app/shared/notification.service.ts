import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  success(message: string, duration = 5000): void {
    this.show(message, duration);
  }

  error(message: string, duration = 5000): void {
    this.show(message, duration);
  }

  private show(message: string, duration: number): void {
    this.snackBar.open(message, 'إغلاق', {
      duration,
      direction: 'rtl',
    });
  }
}

import { Component, inject, signal, effect, untracked, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Library } from '../../services/library';
import { SelectedUserService } from '../../services/selected-user.service';
import { Loan } from '../../models/library.models';

@Component({
  selector: 'app-active-loans',
  imports: [DatePipe],
  templateUrl: './active-loans.html',
})
export class ActiveLoans {
  library = inject(Library);
  userService = inject(SelectedUserService);
  loading = signal(false);
  error = signal('');
  embedded = input(false);
  changed = output<void>();
  loans = signal<Loan[]>([]);
  message = signal('');

  constructor() {
    // Reload whenever the selected user changes (including first load).
    effect(() => {
      this.userService.selectedUser();
      untracked(() => {
        this.message.set('');
        this.loadLoans();
      });
    });
  }

  loadLoans(): void {
    const user = this.userService.selectedUser();
    if (user?.role !== 'librarian') return;
    this.loading.set(true);
    this.error.set('');
    this.library.getActiveLoans(user.id).subscribe({
      next: (response) => {
        this.loans.set(response.loans ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Unable to load active loans.');
        this.loading.set(false);
      },
    });
  }

  returnBook(loan: Loan): void {
    const user = this.userService.selectedUser();
    if (!user) return;
    this.message.set('');
    this.error.set('');
    this.library.returnBook(loan.id, user.id).subscribe({
      next: (response) => {
        this.message.set(response.message || 'Book returned.');
        this.loadLoans();
        this.changed.emit();
      },
      error: (err) => this.error.set(err.error?.message || 'Unable to return this book.'),
    });
  }
}

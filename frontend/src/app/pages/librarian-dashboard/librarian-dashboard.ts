import { Component, inject, signal, effect, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ActiveLoans } from '../active-loans/active-loans';
import { Library } from '../../services/library';
import { SelectedUserService } from '../../services/selected-user.service';
import { Book, Loan } from '../../models/library.models';

@Component({
  selector: 'app-librarian-dashboard',
  imports: [RouterLink, ActiveLoans],
  templateUrl: './librarian-dashboard.html',
})
export class LibrarianDashboard {
  library = inject(Library);
  userService = inject(SelectedUserService);
  loading = signal(false);
  error = signal('');
  books = signal<Book[]>([]);
  activeLoans = signal<Loan[]>([]);

  constructor() {
    effect(() => {
      this.userService.selectedUser();
      untracked(() => this.loadDashboard());
    });
  }

  loadDashboard(): void {
    const user = this.userService.selectedUser();
    if (user?.role !== 'librarian') return;
    const fail = () => this.error.set('Unable to load library data.');
    this.library.getBooks().subscribe({ next: (r) => this.books.set(r.books ?? []), error: fail });
    this.library
      .getActiveLoans(user.id)
      .subscribe({ next: (r) => this.activeLoans.set(r.loans ?? []), error: fail });
  }

  getTotalCopies(): number {
    return this.books().reduce((total, book) => total + book.totalCopies, 0);
  }

  getAvailableCopies(): number {
    return this.books().reduce((total, book) => total + book.availableCopies, 0);
  }
}

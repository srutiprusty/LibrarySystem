import { Component, inject, signal, effect, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Library } from '../../services/library';
import { SelectedUserService } from '../../services/selected-user.service';
import { Book } from '../../models/library.models';

@Component({
  selector: 'app-member-dashboard',
  imports: [FormsModule],
  templateUrl: './member-dashboard.html',
})
export class MemberDashboard {
  library = inject(Library);
  userService = inject(SelectedUserService);
  loading = signal(false);
  error = signal('');
  books = signal<Book[]>([]);
  search = signal('');
  private request?: Subscription;
  message = signal('');

  constructor() {
    // Reload whenever the selected user changes (including first load).
    effect(() => {
      this.userService.selectedUser();
      untracked(() => {
        this.message.set('');
        this.loadBooks();
      });
    });
  }

  loadBooks(): void {
    this.request?.unsubscribe(); // drop older searches
    this.loading.set(true);
    this.error.set('');
    this.request = this.library.getBooks(this.search()).subscribe({
      next: (response) => {
        this.books.set(response.books ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Unable to load books.');
        this.loading.set(false);
      },
    });
  }

  onSearchChange(value: string): void {
    this.search.set(value);
    this.loadBooks();
  }

  borrow(book: Book): void {
    const user = this.userService.selectedUser();
    if (!user) return;
    this.message.set('');
    this.error.set('');
    this.library.borrowBook(user.id, book.id).subscribe({
      next: (response) => {
        this.message.set(response.message || 'Book borrowed.');
        this.loadBooks();
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Unable to borrow this book.');
        this.request?.unsubscribe();
        this.library.getBooks(this.search()).subscribe((r) => this.books.set(r.books ?? []));
      },
    });
  }
}

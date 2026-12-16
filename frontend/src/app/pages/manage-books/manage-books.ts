import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Library } from '../../services/library';
import { SelectedUserService } from '../../services/selected-user.service';
import { Book } from '../../models/library.models';

@Component({
  selector: 'app-manage-books',
  imports: [FormsModule],
  templateUrl: './manage-books.html',
})
export class ManageBooks {
  library = inject(Library);
  userService = inject(SelectedUserService);
  loading = signal(false);
  error = signal('');
  books = signal<Book[]>([]);
  message = signal('');
  saving = signal(false);
  search = signal('');
  editingBookId = signal<number | null>(null);
  form = { title: '', author: '', totalCopies: 1 };
  filteredBooks = computed(() => {
    const term = this.search().trim().toLowerCase();
    return this.books().filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(term));
  });

  constructor() {
    this.loadBooks();
  }

  loadBooks(): void {
    this.loading.set(true);
    this.error.set('');
    this.library.getBooks().subscribe({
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

  resetForm(): void {
    this.form = { title: '', author: '', totalCopies: 1 };
    this.editingBookId.set(null);
  }

  editBook(book: Book): void {
    this.form = { title: book.title, author: book.author, totalCopies: book.totalCopies };
    this.editingBookId.set(book.id);
    this.message.set('');
    this.error.set('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveBook(): void {
    const user = this.userService.selectedUser();
    if (user?.role !== 'librarian' || this.saving()) return;
    const payload = {
      title: this.form.title.trim(),
      author: this.form.author.trim(),
      totalCopies: Number(this.form.totalCopies),
    };
    const id = this.editingBookId();
    const request = id
      ? this.library.updateBook(id, user.id, payload)
      : this.library.addBook(user.id, payload);
    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    request.subscribe({
      next: (response) => {
        this.saving.set(false);
        this.message.set(response.message || 'Book saved.');
        this.resetForm();
        this.loadBooks();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Unable to save book.');
      },
    });
  }

  deleteBook(book: Book): void {
    const user = this.userService.selectedUser();
    if (!user || !confirm(`Delete "${book.title}"?`)) return;
    this.message.set('');
    this.error.set('');
    this.library.deleteBook(book.id, user.id).subscribe({
      next: (response) => {
        this.message.set(response.message || 'Book deleted.');
        this.loadBooks();
      },
      error: (err) => this.error.set(err.error?.message || 'Unable to delete book.'),
    });
  }
}

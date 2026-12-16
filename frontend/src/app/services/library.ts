import { Injectable } from '@angular/core';
import { User, Book, Loan } from '../models/library.models';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

const API_URL = 'http://localhost:5000/api';

@Injectable({
  providedIn: 'root',
})
export class Library {
  constructor(private http: HttpClient) {}

  getUsers(): Observable<{ success: boolean; users: User[] }> {
    return this.http.get<{ success: boolean; users: User[] }>(`${API_URL}/users`);
  }

  getBooks(search = ''): Observable<{ success: boolean; books: Book[] }> {
    return this.http.get<{ success: boolean; books: Book[] }>(`${API_URL}/books`, {
      params: { search },
    });
  }

  borrowBook(userId: number, bookId: number): Observable<any> {
    return this.http.post(`${API_URL}/loans`, { userId, bookId });
  }

  getMyLoans(userId: number): Observable<{ success: boolean; loans: Loan[] }> {
    return this.http.get<{ success: boolean; loans: Loan[] }>(`${API_URL}/loans/my/${userId}`);
  }

  returnBook(loanId: number, userId: number): Observable<any> {
    return this.http.patch(`${API_URL}/loans/returnbook/${loanId}`, { userId });
  }

  getActiveLoans(librarianId: number): Observable<{
    success: boolean;
    loans: Loan[];
  }> {
    return this.http.get<{ success: boolean; loans: Loan[] }>(`${API_URL}/loans/active`, {
      params: { librarianId },
    });
  }

  addBook(
    librarianId: number,
    book: { title: string; author: string; totalCopies: number },
  ): Observable<any> {
    return this.http.post(`${API_URL}/books/add`, {
      librarianId,
      ...book,
    });
  }

  updateBook(
    bookId: number,
    librarianId: number,
    book: { title: string; author: string; totalCopies: number },
  ): Observable<any> {
    return this.http.put(`${API_URL}/books/${bookId}`, {
      librarianId,
      ...book,
    });
  }

  deleteBook(bookId: number, librarianId: number): Observable<any> {
    return this.http.delete(`${API_URL}/books/${bookId}`, {
      body: { librarianId },
    });
  }
}

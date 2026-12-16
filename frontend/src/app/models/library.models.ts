export interface User {
  id: number;
  name: string;
  role: 'member' | 'librarian';
}

export interface Book {
  id: number;
  title: string;
  author: string;
  totalCopies: number;
  availableCopies: number;
}

export interface Loan {
  id: number;
  userId: number;
  memberName?: string;
  bookId: number;
  bookTitle: string;
  bookAuthor?: string;
  borrowedAt: string;
  dueDate: string;
  isOverdue: boolean;
  returnedAt?: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  users?: T[];
  books?: T[];
  loans?: T[];
  loan?: T;
  book?: T;
}

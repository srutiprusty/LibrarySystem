import { Injectable, signal, computed } from '@angular/core';
import { User } from '../models/library.models';
import { Library } from './library';

@Injectable({
  providedIn: 'root',
})
export class SelectedUserService {
  users = signal<User[]>([]);
  selectedUser = signal<User | null>(null);

  loadingUsers = signal(false);
  error = signal('');

  isLibrarian = computed(() => this.selectedUser()?.role === 'librarian');

  isMember = computed(() => this.selectedUser()?.role === 'member');

  constructor(private library: Library) {}

  loadUsers(): void {
    this.loadingUsers.set(true);
    this.error.set('');

    this.library.getUsers().subscribe({
      next: (response) => {
        const users = response.users ?? [];

        this.setUsers(users);
        this.loadingUsers.set(false);
      },
      error: (err) => {
        console.error('Failed to load users:', err);
        this.error.set('Unable to load users. Please check the backend.');
        this.loadingUsers.set(false);
      },
    });
  }

  setUsers(users: User[]): void {
    this.users.set(users);

    if (users.length > 0 && !this.selectedUser()) {
      this.selectedUser.set(users[0]);
    }
  }

  selectUser(userId: number): void {
    const user = this.users().find((user) => user.id === Number(userId));

    if (user) {
      this.selectedUser.set(user);
    }
  }
}

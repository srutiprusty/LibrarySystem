import { Component, OnInit, effect, inject, untracked } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SelectedUserService } from './services/selected-user.service';
import { Navbar } from './components/navbar/navbar';

@Component({ selector: 'app-root', imports: [RouterOutlet, Navbar], templateUrl: './app.html' })
export class App implements OnInit {
  selectedUserService = inject(SelectedUserService);
  private router = inject(Router);

  constructor() {
    effect(() => {
      const user = this.selectedUserService.selectedUser();
      if (!user) return;
      untracked(() => {
        const staffPage = /^\/(librarian|manage-books|active-loans)/.test(this.router.url);
        const staff = user.role === 'librarian';
        if (staffPage !== staff) this.router.navigateByUrl(staff ? '/librarian' : '/');
      });
    });
  }

  ngOnInit(): void {
    this.selectedUserService.loadUsers();
  }
}

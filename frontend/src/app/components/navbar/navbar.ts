import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SelectedUserService } from '../../services/selected-user.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
})
export class Navbar {
  userService = inject(SelectedUserService);
  router = inject(Router);
  open = signal(false);
  memberLinks = [
    { path: '/', label: 'Browse books' },
    { path: '/my-loans', label: 'My loans' },
  ];
  staffLinks = [
    { path: '/librarian', label: 'Dashboard' },
    { path: '/manage-books', label: 'Manage books' },
    { path: '/active-loans', label: 'Active loans' },
  ];

  onUserChange(event: Event): void {
    this.userService.selectUser(Number((event.target as HTMLSelectElement).value));
    this.open.set(false);
    const staff = this.userService.selectedUser()?.role === 'librarian';
    this.router.navigate([staff ? '/librarian' : '/']);
  }
}

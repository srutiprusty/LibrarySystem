import { Routes } from '@angular/router';
import { MemberDashboard } from './pages/member-dashboard/member-dashboard';
import { MyLoans } from './pages/my-loans/my-loans';
import { LibrarianDashboard } from './pages/librarian-dashboard/librarian-dashboard';
import { ManageBooks } from './pages/manage-books/manage-books';
import { ActiveLoans } from './pages/active-loans/active-loans';

export const routes: Routes = [
  {
    path: '',
    component: MemberDashboard,
  },
  {
    path: 'my-loans',
    component: MyLoans,
  },
  {
    path: 'librarian',
    component: LibrarianDashboard,
  },
  {
    path: 'manage-books',
    component: ManageBooks,
  },
  {
    path: 'active-loans',
    component: ActiveLoans,
  },
  { path: '**', redirectTo: '' },
];

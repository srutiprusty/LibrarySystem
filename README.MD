# LibraryHub: Library Management System

A small library app where members find, borrow and return books, and librarians manage the catalogue and active loans.

## Tech stack

- **Frontend:** Angular 21 (standalone components, Signals), TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, SQLite (better-sqlite3)

## Features

- **Members:** search books by title or author, see available copies, borrow, view loans and due dates, return.
- **Librarians:** dashboard, add, edit and delete books, view all active loans, return a book for a member.

## Run locally

```bash
git clone https://github.com/srutiprusty/LibrarySystem.git
```

Backend (http://localhost:5000):

# add this credentials in env file inside backend folder

```
PORT=5000
DB_PATH=./library.db
```

terminal -

```bash
cd backend
npm install
npm run dev
npm start
```

Frontend (http://localhost:4200), in a second terminal:

```bash
cd frontend
npm install
ng serve
```

The seed script only fills empty tables. To reset the data, stop the server, delete `library.db` and seed again. `DB_PATH` changes the database location.

## Mock users

There is no real login. Pick a user from the dropdown.

| Name         | Role      |
| ------------ | --------- |
| Alex Morgan  | Librarian |
| Jamie Wilson | Member    |
| Taylor Smith | Member    |
| Jordan Lee   | Member    |

## Data model

| Table | Fields                                                                  |
| ----- | ----------------------------------------------------------------------- |
| Users | id, name, role (`member` or `librarian`)                                |
| Books | id, title, author, totalCopies, availableCopies                         |
| Loans | id, userId, bookId, borrowedAt, dueDate, returnedAt (null while active) |

## API

| Method | Path                           | Purpose                                        |
| ------ | ------------------------------ | ---------------------------------------------- |
| GET    | /api/users                     | List mock users                                |
| GET    | /api/books?search=             | List or search books                           |
| POST   | /api/books/add                 | Add a book (librarian)                         |
| PUT    | /api/books/:bookId             | Update a book (librarian)                      |
| DELETE | /api/books/:bookId             | Delete a book with no loan history (librarian) |
| POST   | /api/loans                     | Borrow a book (member)                         |
| GET    | /api/loans/my/:userId          | A member's active loans                        |
| GET    | /api/loans/active?librarianId= | All active loans (librarian)                   |
| PATCH  | /api/loans/returnbook/:loanId  | Return a loan (its member or a librarian)      |

## Business rules (enforced by the backend)

- A loan is due 14 days after borrowing, and is overdue once that time has passed.
- A member can have at most 3 active loans.
- **Last copy:** borrowing runs in a transaction and decreases the count only if a copy is available. A second request for the last copy gets a 409 error.

## Roles and security

The frontend shows screens according to the selected role. The backend checks role rules, but with no authentication it trusts the user ID sent in each request. A real application would take the user's identity from a verified session or token.

## AI usage note

## 1 **Tool:** Claude

- **Used for:** frontend UI restyling, debugging build and API errors, reviewing the backend and drafting this README.

## 2 - **Tool:** ChatGPT

- **Used for:** ChatGPT was used as a development assistant during the planning and implementation.

### Overview

ChatGPT was used as a development assistant while planning and implementing the Library Management System. It helped clarify the assignment requirements, explain unfamiliar Angular concepts, suggest backend implementation approaches, and troubleshoot issues during development. The final implementation was reviewed and adapted by the developer.
How AI Was Used

1. Requirement Analysis and Planning

- Helped break the assignment into member and librarian workflows.
- Identified the main features, including browsing and searching books, borrowing and returning books, viewing active loans, and librarian catalogue management.
- Discussed a simple project structure and the responsibilities of the frontend and backend.

2. Backend and Database Development

- Suggested an SQLite database structure with three tables: Users, Books, and Loans.
- Provided implementation guidance for fetching users, searching books, borrowing books, returning books, and librarian book-management actions.
- Explained important business rules, including the 14-day loan period, the maximum of three active loans per member, role-based permissions, and updating available copies.
- Discussed using database transactions so that loan records and book-copy counts remain consistent.

3. Angular Frontend Development

- Explained the main differences between React and Angular, since Angular was new to the developer.
- Clarified Angular concepts such as standalone components, templates, services, dependency injection, routing, Signals, and HttpClient.
- Suggested a feature-based folder structure and using services to communicate with the backend and share application state.
- Provided guidance for implementing the mock-user selector and displaying different actions for members and librarians.
- Helped prepare a UI prompt for a responsive interface using Angular and Tailwind CSS.

4. Debugging and Verification

- Helped investigate backend issues, including a Book not found response, by suggesting checks for route parameters, database IDs, and route configuration.
- Suggested manual verification scenarios for borrowing and returning books, loan limits, due dates, available-copy updates, and librarian permissions.

### Developer Responsibility

ChatGPT's responses were used as guidance and reference examples, not treated as a substitute for understanding or verification. The developer reviewed and adapted suggestions to the project, integrated the frontend and backend, and remains responsible for checking the final code and confirming that the application works as expected.

# Student Hub

A clean, responsive student roster built with plain HTML, CSS, and JavaScript. Add students by name and roll number, search the roster, and remove records when needed. Student data is saved locally in the current browser; it is not sent to a server.

## Run locally

This project has no install-time dependencies. From the project folder, run:

```sh
npm start
```

Then open [http://localhost:4173](http://localhost:4173). You can also use any static file server that supports JavaScript modules.

## Features

- Add students with inline validation and case-insensitive unique roll numbers.
- View the complete roster, including each student's roll number and date added.
- Search by student name or roll number.
- Delete a student directly from the roster.
- Automatically persist changes in browser local storage.
- Responsive blue-and-white layout with accessible labels, keyboard focus states, and empty states.

## Checks

```sh
npm run check
npm test
```

The tests use Node's built-in test runner; no extra packages are required.

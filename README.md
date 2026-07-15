![](.gitlab/bookherandbed.svg)

<center>

# BookHer&Bed Client

The client service for the BookHer&Bed application.

</center>

## Overview

This repository contains the Angular-based frontend for the **BookHer&Bed** project. It provides the user interface for interacting with the backend API.

## Technologies

- **Framework:** [Angular](https://angular.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Runtime:** [Node.js](https://nodejs.org/)
- **Testing:** [Jasmine](https://jasmine.github.io/) & [Karma](https://karma-runner.github.io/)
- **CI/CD:** [GitLab CI/CD](https://docs.gitlab.com/ee/ci/)

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v22.x recommended)
- [npm](https://www.npmjs.com/)
- [Angular CLI](https://angular.dev/tools/cli)

## Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run start
   ```
   The client will be running at `http://localhost:4200` (default Angular port).

## Running Tests

The project uses Karma/Jasmine for testing.

**Run Tests:**
```bash
npm run test
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run start` | Starts the development server. |
| `npm run build` | Compiles the application for production. |
| `npm run test` | Runs the test suite. |
| `npm run lint` | Runs ESLint to check for code quality issues. |

## CI/CD

This project uses GitLab CI/CD to automate testing and building. Every push to the repository triggers a pipeline that performs:
1. **Linting:** Ensures code style consistency.
2. **Testing:** Runs unit tests to prevent regressions.
3. **Build:** Verifies that the application compiles successfully.

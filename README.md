# Meal Plan Web

React and Vite frontend for the Meal Plan budget app. Shoppers browse recipes and build meal plans within a set budget in JOD, and admins manage recipes and users.

## Features

- Sign in, register, and edit your name from the header
- Protected routes with role-based navigation and controls
- Recipe browsing and search, plus a shared add/edit form for admins with TheMealDB search autofill
- Meal plan creation, renaming, deletion, and day-by-day meal tracking with budget validation
- Responsive layout across phone, tablet, and desktop widths using plain CSS

## Technologies

- React (JavaScript)
- Vite
- React Router
- Plain CSS

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file (optional locally; defaults to `http://localhost:4000`) with:
   - `VITE_API_URL`
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Pages

1. **Sign In** (`/login`) — Sign in with email and password
2. **Register** (`/register`) — Create a new shopper account
3. **Recipes** (`/recipes`) — Browse and search recipes; admins also see add, edit, and delete actions
4. **Recipe Form** (`/recipes/new`, `/recipes/:id/edit`) — Admin form to add or edit a recipe and search TheMealDB to fill fields
5. **My Plans** (`/plans`) — View your meal plans and create a new plan with budget and people count
6. **One Plan** (`/plans/:id`) — View meals by day, track total against budget, add or remove meals, rename, or delete the plan
7. **Users** (`/users`) — Admin list of accounts with user deletion
- **Edit Name** — Inline form opened from the top header bar

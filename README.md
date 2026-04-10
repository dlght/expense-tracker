# Expense Tracker

A React-based expense tracking application with localStorage persistence, designed to be easily migrated to Supabase later.

## Features

- **Dashboard**: Overview of income, expenses, and remaining money
- **Income Management**: Add monthly income with descriptions
- **Expense Tracking**: 
  - Add planned expenses with optional dates
  - Mark expenses as executed when paid
  - Tag expenses for categorization
- **Tag System**: Create custom tags with colors for expense categorization
- **Monthly Views**: Filter data by month and year
- **Responsive Design**: Works on desktop and mobile

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **Icons**: Lucide React
- **Storage**: localStorage (easily migratable to Supabase)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

## Usage

1. **First Time Setup**: Enter your email when prompted to create a user profile
2. **Add Income**: Go to Income tab to add your monthly income
3. **Add Expenses**: Go to Expenses tab to add planned expenses
4. **Track Spending**: Mark expenses as executed when you pay them
5. **View Dashboard**: Monitor your financial overview

## Data Structure

The app uses the following data models:

- **User**: Basic user information
- **Income**: Monthly income entries with amount and description
- **Expense**: Planned and executed expenses with tags
- **Tag**: Custom categories for expense organization

## Future Migration to Supabase

The application is designed with a clean separation between the UI and data layer:

1. **Database Service** (`src/lib/database.ts`): All data operations are abstracted
2. **Type Definitions** (`src/types.ts`): Clear interfaces for all data models
3. **Component Layer**: Pure UI components that consume data through the service

To migrate to Supabase:
1. Create a Supabase project
2. Replace the `DatabaseService` class with Supabase client calls
3. Update authentication flow
4. No changes needed to React components

## Development

- **Development**: `npm run dev`
- **Build**: `npm run build`
- **Preview**: `npm run preview`
- **Lint**: `npm run lint`

## Project Structure

```
src/
├── components/          # React components
├── lib/
│   └── database.ts     # Data layer (localStorage service)
├── types.ts            # TypeScript type definitions
├── App.tsx             # Main application component
├── main.tsx            # Application entry point
└── index.css           # Global styles with Tailwind
```

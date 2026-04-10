# AI Agent Guide - Expense Tracker Project

This document provides comprehensive guidance for AI agents to continue development of the Expense Tracker React application.

## Project Overview

A React-based expense tracking application with localStorage persistence, designed to be easily migrated to Supabase. The app allows users to track monthly income, plan expenses, execute them, and categorize spending with custom tags.

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS
- **Icons**: Lucide React
- **Storage**: localStorage (migratable to Supabase)
- **State Management**: React hooks + custom database service

## Project Structure

```
expense-tracker/
├── src/
│   ├── lib/
│   │   └── database.ts          # Data layer - localStorage service
│   ├── types.ts                 # TypeScript type definitions
│   ├── App.tsx                  # Main application with all components
│   ├── main.tsx                 # Entry point
│   └── index.css                # Global styles (Tailwind)
├── package.json                 # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── tailwind.config.js          # TailwindCSS configuration
├── vite.config.ts              # Vite build configuration
└── README.md                   # User documentation
```

## Core Architecture

### Data Layer (`src/lib/database.ts`)
- **DatabaseService class**: Abstracts all data operations
- **localStorage persistence**: All data stored locally
- **Methods**: CRUD operations for users, income, expenses, tags
- **Migration ready**: Clean interface for Supabase replacement

### Type System (`src/types.ts`)
```typescript
interface User {
  id: string;
  email: string;
  createdAt: Date;
}

interface Income {
  id: string;
  userId: string;
  amount: number;
  month: number;
  year: number;
  description?: string;
  createdAt: Date;
}

interface Expense {
  id: string;
  userId: string;
  description: string;
  amount: number;
  plannedDate?: Date;
  actualDate?: Date;
  status: 'planned' | 'executed';
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface Tag {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: Date;
}
```

### Component Architecture (`src/App.tsx`)
All components are currently in a single file but organized as separate functional components:

- **App**: Main container with routing and state management
- **IncomeManager**: Income CRUD operations
- **ExpenseManager**: Expense CRUD operations and execution
- **TagManager**: Tag creation and management

## Key Features Implementation

### 1. User Management
- Simple email-based user creation
- Automatic user session persistence
- No authentication (localStorage based)

### 2. Income Tracking
- Add monthly income with descriptions
- Month/year selection
- Historical income viewing

### 3. Expense Management
- Create planned expenses with tags and dates
- Mark expenses as executed (updates money pool)
- View all expenses with status indicators

### 4. Tag System
- Create custom tags with colors
- Apply multiple tags to expenses
- Visual tag display on expense items

### 5. Dashboard
- Real-time financial overview
- Total income, expenses, and remaining money
- Quick expense execution from planned list
- Month/year filtering

## Development Guidelines

### Adding New Features

1. **Update Types First**: Always add/update interfaces in `types.ts`
2. **Extend Database Service**: Add methods to `DatabaseService` class
3. **Create Components**: Add new functional components in `App.tsx`
4. **Update UI**: Add navigation and integrate with existing state

### Database Service Pattern
```typescript
// Example: Adding a new data type
async addNewFeature(data: NewFeatureType): Promise<FeatureType> {
  if (!this.currentUserId) throw new Error('No user logged in');
  
  const feature: FeatureType = {
    id: crypto.randomUUID(),
    userId: this.currentUserId,
    ...data,
    createdAt: new Date(),
  };
  this.features.push(feature);
  this.saveToStorage();
  return feature;
}

getFeatures(): FeatureType[] {
  if (!this.currentUserId) return [];
  return this.features.filter(feature => feature.userId === this.currentUserId);
}
```

### Component Pattern
```typescript
function FeatureManager({ user, onRefresh }: { user: User; onRefresh: () => void }) {
  const [formData, setFormData] = useState(initialState);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.addFeature(formData);
    setFormData(initialState);
    onRefresh();
  };
  
  const items = db.getFeatures();
  
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      {/* Form and list rendering */}
    </div>
  );
}
```

## Migration to Supabase

When ready to migrate to Supabase:

1. **Install Supabase client**: `npm install @supabase/supabase-js`
2. **Create Supabase project**: Set up database tables matching the types
3. **Replace DatabaseService**: Create new service using Supabase client
4. **Add Authentication**: Implement proper user authentication
5. **Update Component Integration**: No changes needed if interface remains same

### Supabase Migration Example
```typescript
// New service structure
class SupabaseDatabaseService {
  private supabase = createClient(url, key);
  
  async addIncome(amount: number, month: number, year: number, description?: string): Promise<Income> {
    const { data, error } = await this.supabase
      .from('incomes')
      .insert({ amount, month, year, description, user_id: this.currentUserId })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
}
```

## Common Tasks

### Adding New Form Fields
1. Update the relevant TypeScript interface
2. Add form input to component JSX
3. Update form state and submission handler
4. Extend database service method

### Adding New Filters
1. Add filter state to component
2. Update database service methods to accept filter parameters
3. Add filter UI controls
4. Update data fetching logic

### Improving UI/UX
- Use TailwindCSS classes for styling
- Maintain consistent component structure
- Add loading states and error handling
- Ensure responsive design

## Testing

The app includes a development server that can be started with:
```bash
npm run dev
```

Test data persists in localStorage and survives page refreshes.

## Current Limitations

1. **No Real Authentication**: Uses simple email prompt
2. **Single User Device**: Data stored locally only
3. **No Data Export/Import**: No backup/restore functionality
4. **Basic Reporting**: Limited analytics and insights
5. **No Recurring Expenses**: All expenses are one-time

## Future Enhancement Ideas

1. **Supabase Integration**: Proper authentication and cloud storage
2. **Advanced Analytics**: Spending trends, category breakdowns
3. **Budget Planning**: Set and track budget limits
4. **Recurring Expenses**: Automatic expense generation
5. **Data Visualization**: Charts and graphs
6. **Mobile App**: React Native version
7. **Receipt Upload**: Image storage and OCR
8. **Bank Integration**: Plaid/API connectivity

## Development Commands

```bash
npm install          # Install dependencies
npm run dev         # Start development server
npm run build       # Build for production
npm run preview     # Preview production build
npm run lint        # Run ESLint
```

## Important Notes for AI Agents

1. **Maintain Type Safety**: Always update TypeScript interfaces
2. **Preserve Data Structure**: Don't break existing data format
3. **Follow Component Pattern**: Maintain consistent component structure
4. **Test Thoroughly**: Ensure new features work with existing data
5. **Document Changes**: Update this guide when making significant changes

# BazaarFlow Development Conventions

> Middle East Multi-language ERP System
> Version: 1.0.0

## Table of Contents

1. [Git Branch Strategy](#git-branch-strategy)
2. [Code Style](#code-style)
3. [Naming Conventions](#naming-conventions)
4. [Directory Structure](#directory-structure)
5. [Commit Messages](#commit-messages)
6. [Pull Request Process](#pull-request-process)
7. [TypeScript Guidelines](#typescript-guidelines)
8. [API Guidelines](#api-guidelines)
9. [Testing Requirements](#testing-requirements)
10. [Documentation](#documentation)

---

## Git Branch Strategy

### Branch Naming

```
{type}/{ticket-id}-{short-description}
```

**Types:**

| Type | Description | Example |
|------|-------------|---------|
| feature | New feature | `feature/PRD-123-user-auth` |
| fix | Bug fix | `fix/PRD-456-login-timeout` |
| hotfix | Urgent production fix | `hotfix/PRD-789-payment-crash` |
| release | Release preparation | `release/v1.2.0` |
| chore | Maintenance tasks | `chore/update-deps` |
| docs | Documentation only | `docs/api-auth-section` |
| refactor | Code refactoring | `refactor/inventory-service` |

### Branch Protection

- `main` - No direct commits, requires PR review
- `develop` - No direct commits, requires PR review
- Feature branches - No restrictions

### Workflow

```
main (production)
    ↑ merge via release tag
release/v1.2.0
    ↑ merge from develop
develop (integration)
    ↑ merge from feature branches
feature/PRD-123-xxx
```

---

## Code Style

### ESLint Configuration

```json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "prettier"
  ],
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint", "react", "react-hooks", "prettier"],
  "rules": {
    "prettier/prettier": "error",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/no-explicit-any": "warn",
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off"
  }
}
```

### Prettier Configuration

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "avoid",
  "endOfLine": "lf"
}
```

### File Organization

- One component per file
- Maximum 300 lines per file (soft limit)
- Related utilities in `utils/` or `helpers/`
- Types in `types/` or co-located with feature

### Import Order

```typescript
// 1. React / Framework imports
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

// 2. Third-party libraries
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';

// 3. Internal modules (absolute)
import { Button, Modal } from '@components/ui';
import { useAuth } from '@hooks/useAuth';
import { formatCurrency } from '@utils/currency';

// 4. Internal relative imports
import { UserAvatar } from '../components/UserAvatar';
import { validateEmail } from './validation';

// 5. Types (can be anywhere but grouped)
import type { User, UserRole } from '@/types';

// 6. Assets and styles
import './UserCard.css';
```

---

## Naming Conventions

### Files

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `UserProfile.tsx` |
| Pages | kebab-case | `user-profile.tsx` |
| Hooks | camelCase + use prefix | `useUserProfile.ts` |
| Services | camelCase | `userService.ts` |
| Types | PascalCase | `UserTypes.ts` |
| Utils | camelCase | `formatCurrency.ts` |
| Constants | SCREAMING_SNAKE | `API_ENDPOINTS.ts` |
| Config | camelCase | `appConfig.ts` |
| Tests | Same as source + .test | `useUserProfile.test.ts` |

### Variables and Functions

```typescript
// ✅ Good
const userName = 'Ahmed';
const isLoading = false;
const userList: User[] = [];
const fetchUserById = async (id: string) => {};
const handleSubmit = (event: FormEvent) => {};
const VAT_RATE = 0.05;
const MAX_RETRY_COUNT = 3;

// ❌ Bad
const u = 'Ahmed';
const loading = false;
const users = [];
const getUser = async (id: string) => {};
const onSubmit = (e: FormEvent) => {};
const vatRate = 0.05;
```

### Components (React)

```typescript
// Component file: UserProfile.tsx
interface UserProfileProps {
  userId: string;
  className?: string;
  onEdit?: () => void;
}

// Component name: PascalCase
export function UserProfile({ userId, className, onEdit }: UserProfileProps) {
  // Hooks first
  const { user, isLoading } = useUser(userId);
  
  // Derived state
  const displayName = user ? `${user.firstName} ${user.lastName}` : '';
  
  // Handlers
  const handleEditClick = () => onEdit?.();
  
  // Early return for loading/empty states
  if (isLoading) return <Skeleton />;
  if (!user) return <EmptyState />;
  
  // Render
  return (
    <div className={className}>
      <h2>{displayName}</h2>
      <Button onClick={handleEditClick}>Edit</Button>
    </div>
  );
}
```

### Database/API Naming

| Context | Convention | Example |
|---------|------------|---------|
| Database table | snake_case, plural | `purchase_orders` |
| Database column | snake_case | `order_number` |
| API endpoint | kebab-case, plural nouns | `/purchase-orders` |
| API field | camelCase | `orderNumber` |
| Enum value | SCREAMING_SNAKE | `ORDER_STATUS.DRAFT` |

### i18n Keys

```
{module}.{component}.{action}.{detail}

Examples:
- common.buttons.save
- common.buttons.cancel
- common.errors.required
- invoice.title.create
- invoice.fields.customer
- product.create.success
- product.create.error.duplicate_sku
```

---

## Directory Structure

### Monorepo Structure

```
bazaarflow/
├── apps/
│   ├── web/                    # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/           # App router pages
│   │   │   ├── components/    # Shared components
│   │   │   ├── hooks/         # Custom hooks
│   │   │   ├── lib/           # Utilities
│   │   │   ├── services/      # API services
│   │   │   ├── store/         # State management
│   │   │   ├── types/         # Shared types
│   │   │   └── i18n/          # Translations
│   │   └── package.json
│   │
│   └── api/                    # Node.js backend
│       ├── src/
│       │   ├── modules/       # Feature modules
│       │   │   ├── auth/
│       │   │   ├── products/
│       │   │   ├── orders/
│       │   │   └── ...
│       │   ├── common/        # Shared utilities
│       │   ├── config/        # Configuration
│       │   ├── database/      # DB setup
│       │   └── main.ts
│       └── package.json
│
├── packages/
│   ├── shared/                 # Shared types & utilities
│   │   ├── types/
│   │   ├── utils/
│   │   └── constants/
│   │
│   └── ui/                     # Design system
│       ├── src/
│       │   ├── components/
│       │   ├── hooks/
│       │   └── styles/
│       └── package.json
│
├── tools/                      # Build/dev scripts
├── .gitignore
├── package.json               # Root package.json (workspaces)
├── turbo.json                # Turborepo config
└── README.md
```

### Module Structure (Backend)

```
modules/products/
├── products.controller.ts    # HTTP handlers
├── products.service.ts       # Business logic
├── products.repository.ts    # Data access
├── products.validator.ts    # Input validation
├── products.events.ts       # Event handlers
├── products.router.ts       # Route definitions
├── products.types.ts        # Module types
└── products.test.ts        # Tests
```

### Feature Structure (Frontend)

```
features/inventory/
├── components/
│   ├── StockTable.tsx
│   ├── StockForm.tsx
│   └── StockFilters.tsx
├── hooks/
│   ├── useStock.ts
│   └── useStockMutations.ts
├── services/
│   └── inventoryApi.ts
├── types/
│   └── inventory.ts
├── utils/
│   └── stockCalculations.ts
└── index.ts                 # Public exports
```

---

## Commit Messages

### Format

```
{type}({scope}): {subject}

[optional body]

[optional footer]
```

### Types

| Type | Description |
|------|-------------|
| feat | New feature |
| fix | Bug fix |
| docs | Documentation changes |
| style | Formatting, white-space |
| refactor | Code restructuring |
| perf | Performance improvement |
| test | Adding/modifying tests |
| build | Build system changes |
| ci | CI/CD changes |
| chore | Other changes |

### Examples

```
feat(orders): add bulk cancel functionality

Allow users to cancel multiple orders at once with confirmation dialog.

Closes PRD-123
```

```
fix(auth): resolve token refresh race condition

When multiple requests fail simultaneously, only one refresh was being
processed, causing others to fail with 401 errors.

PRD-456
```

```
docs(api): update purchase order endpoint documentation

Added examples for dual-currency requests and response format.
```

```
refactor(inventory): extract stock calculation utilities

Moved calculateAvailableQty and calculateReorderPoint to shared package
for use in both frontend and backend.
```

### Rules

- Subject line ≤ 72 characters
- Use imperative mood: "add" not "added" or "adds"
- Don't end subject with period
- Separate subject from body with blank line
- Reference issues: `Closes #123` or `PRD-123`

---

## Pull Request Process

### PR Requirements

- [ ] Title follows commit convention
- [ ] Description explains what and why
- [ ] Linked issue(s)
- [ ] All tests pass
- [ ] Lint/format checks pass
- [ ] Coverage maintained or increased
- [ ] Breaking changes documented
- [ ] Screenshots/recordings for UI changes

### PR Template

```markdown
## Summary

Brief description of changes.

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

Describe how changes were tested.

## Checklist

- [ ] My code follows the style guidelines
- [ ] I have performed self-review
- [ ] I have commented complex code
- [ ] I have updated documentation
- [ ] My changes generate no new warnings
- [ ] New and existing tests pass
```

### Code Review Guidelines

**For Author:**
- Respond within 24 hours
- Address all comments before merging
- Use "Resolve" only when addressed
- Don't take feedback personally

**For Reviewer:**
- Review within 48 hours
- Be specific and constructive
- Approve with minor comments if blocking
- Block with major concerns

### Merge Strategy

- Squash and merge for feature branches
- Merge commit for release branches
- Delete branch after merge

---

## TypeScript Guidelines

### Strict Mode

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### Type Definitions

```typescript
// ✅ Good: Explicit types
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: Date;
}

// ✅ Good: Use enums for limited values
enum OrderStatus {
  Draft = 'draft',
  Pending = 'pending',
  Confirmed = 'confirmed',
  Completed = 'completed',
}

// ❌ Bad: Using 'any'
function processData(data: any) { ... }

// ✅ Good: Unknown with type guards
function processData(data: unknown) {
  if (isUser(data)) { ... }
}

// ✅ Good: Generic constraints
function getFirst<T extends unknown[]>(arr: T): T[0] | undefined {
  return arr[0];
}
```

### Function Signatures

```typescript
// ✅ Good: Explicit return type
function calculateTotal(items: OrderItem[]): Money {
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  return { amount: subtotal, currency: 'AED' };
}

// ✅ Good: Async functions
async function fetchUser(id: string): Promise<User | null> {
  const response = await api.get(`/users/${id}`);
  return response.data;
}

// ❌ Bad: Missing types
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.total, 0);
}
```

### Error Handling

```typescript
// ✅ Good: Typed errors
class ValidationError extends Error {
  constructor(
    message: string,
    public field: string,
    public code: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

// ✅ Good: Result pattern
type Result<T, E = Error> = 
  | { success: true; data: T }
  | { success: false; error: E };

async function createUser(data: CreateUserDTO): Promise<Result<User>> {
  try {
    const user = await db.users.create(data);
    return { success: true, data: user };
  } catch (error) {
    return { success: false, error };
  }
}
```

---

## API Guidelines

### URL Structure

```
/api/v1/{resource}/{id}/{sub-resource}
```

| Endpoint | Description |
|----------|-------------|
| GET /api/v1/products | List products |
| GET /api/v1/products/:id | Get single product |
| POST /api/v1/products | Create product |
| PUT /api/v1/products/:id | Update product |
| DELETE /api/v1/products/:id | Delete product |
| GET /api/v1/products/:id/stock | Get product stock |

### Response Format

```typescript
// Success
{
  success: true,
  message: "Operation successful",
  data: { ... },
  timestamp: "2024-01-15T10:30:00Z",
  requestId: "req_abc123"
}

// Paginated
{
  success: true,
  data: {
    data: [...],
    pagination: {
      page: 1,
      limit: 20,
      total: 100,
      totalPages: 5
    }
  }
}

// Error
{
  success: false,
  message: "Validation failed",
  errors: [
    { field: "email", code: "INVALID_FORMAT", message: "Invalid email" }
  ]
}
```

### HTTP Status Codes

| Code | Use Case |
|------|----------|
| 200 | Success (GET, PUT, PATCH) |
| 201 | Created (POST) |
| 204 | No Content (DELETE) |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict (duplicate) |
| 422 | Unprocessable Entity |
| 429 | Rate Limited |
| 500 | Internal Server Error |

---

## Testing Requirements

### Coverage Thresholds

| Type | Minimum |
|------|---------|
| Statements | 80% |
| Branches | 75% |
| Functions | 80% |
| Lines | 80% |

### Test File Naming

```
src/
├── components/
│   └── UserCard.tsx
└── __tests__/
    └── UserCard.test.tsx
```

### Test Structure

```typescript
describe('useUser hook', () => {
  // Group related tests
  describe('fetchUser', () => {
    it('should fetch user successfully', async () => {
      const { result } = renderHook(() => useUser('usr_123'));
      
      await waitFor(() => {
        expect(result.current.user).toBeDefined();
      });
    });

    it('should handle not found', async () => {
      server.use(
        rest.get('/api/users/:id', (req, res, ctx) => {
          return res(ctx.status(404));
        })
      );
      
      const { result } = renderHook(() => useUser('invalid'));
      
      await waitFor(() => {
        expect(result.current.error).toBe('NOT_FOUND');
      });
    });
  });
});
```

### Test Categories

1. **Unit Tests** - Pure functions, isolated components
2. **Integration Tests** - API routes, database operations
3. **E2E Tests** - Critical user flows
4. **Snapshot Tests** - UI components (sparingly)

---

## Documentation

### Code Comments

```typescript
// ✅ Good: Explain WHY, not WHAT
// Using setTimeout to debounce search input
// to avoid excessive API calls
const debouncedSearch = useMemo(() => {
  return debounce(searchApi, 300);
}, []);

// ❌ Bad: Obvious comments
// Loop through items
items.forEach(item => process(item));

// ✅ Good: JSDoc for public APIs
/**
 * Calculates VAT amount for a given net amount and rate.
 * 
 * @param netAmount - The amount before VAT
 * @param rate - VAT rate as percentage (e.g., 5 for 5%)
 * @returns The VAT amount rounded to 2 decimal places
 * 
 * @example
 * calculateVat(1000, 5) // Returns 50
 */
function calculateVat(netAmount: number, rate: number): number {
  return Math.round(netAmount * (rate / 100) * 100) / 100;
}
```

### README Requirements

Each package should have:

- Description and purpose
- Setup instructions
- Environment variables
- Available scripts
- Key dependencies
- Architecture notes

---

## Additional Guidelines

### Performance

- Lazy load components/routes
- Memoize expensive computations
- Virtualize long lists
- Optimize images (WebP, lazy loading)
- Code split by route

### Security

- Sanitize user input
- Validate on both client and server
- Use parameterized queries
- Store secrets in environment variables
- Implement rate limiting

### Accessibility

- Semantic HTML
- ARIA labels for interactive elements
- Keyboard navigation support
- Color contrast ratios
- Screen reader testing

### RTL Support

- Use logical properties (margin-inline-start)
- Test layouts in RTL direction
- Handle bidirectional text
- Test with Arabic content

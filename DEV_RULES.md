# Development Rules & Best Practices

This document outlines critical rules and best practices to follow during development. Review and update this document regularly as we learn and grow.

---

## 🚨 CRITICAL RULES (Never Violate)

### 1. Authentication: No Database Queries in `onAuthStateChange`

**Rule:** Never use `async` functions or make database queries inside Supabase's `onAuthStateChange` callback.

**Why:** This causes deadlocks and blocks the entire authentication flow.

**Bad Example:**
```typescript
onAuthStateChange((event, session) => {
  // ❌ NEVER DO THIS
  if (session) {
    const user = await getUserData(session.user.id); // Deadlock!
  }
});
```

**Good Example:**
```typescript
onAuthStateChange((event, session) => {
  if (session) {
    // ✅ Just update state, fetch data elsewhere
    setSession(session);
  }
});

// Fetch user data in useEffect after state update
useEffect(() => {
  if (session) {
    fetchUserData(session.user.id);
  }
}, [session]);
```

---

## ⚠️ HIGH PRIORITY RULES

### 2. Input Validation & Sanitization

**Rule:** Always validate and sanitize user inputs before storage or rendering.

**Implementation:**
- Use validation functions from `lib/validation.ts`
- Sanitize data before storing (prevent XSS)
- Never trust client-side input

**Example:**
```typescript
import { validateAmount, sanitizeForDisplay } from '@/lib/validation';

const amountValidation = validateAmount(amount);
if (!amountValidation.isValid) {
  setError(amountValidation.error);
  return;
}
```

### 3. Authentication & Authorization

**Rule:** Always check user authentication and authorization before allowing actions.

**Implementation:**
- Use `useAuth()` hook for auth state
- Check `isAuthenticated` before protected operations
- Use `hasRole()` and `canAccess()` for authorization checks
- Never expose sensitive operations without auth check
- Redirect unauthorized users: Not logged in → `/login`, Logged in but not authorized → `/`

**Example:**
```typescript
const { isAuthenticated, hasRole } = useAuth();

if (!loading) {
  if (!isAuthenticated) {
    // Not logged in - redirect to login
    router.push('/login');
  } else if (!hasRole('admin')) {
    // Logged in but not authorized - redirect to home
    router.push('/');
  }
}
```

### 4. Error Handling

**Rule:** Never use empty catch blocks. Always handle errors properly.

**Bad:**
```typescript
try {
  await someOperation();
} catch {} // ❌ NEVER DO THIS
```

**Good:**
```typescript
try {
  await someOperation();
} catch (error) {
  console.error('Operation failed:', error);
  setError('Failed to complete operation');
  // Notify error tracking service in production
}
```

### 5. Session Management

**Rule:** Always handle session state properly with loading states.

**Implementation:**
- Check `loading` state before rendering auth-dependent content
- Show loading skeletons during auth checks
- Handle session expiration gracefully

**Example:**
```typescript
const { loading, isAuthenticated } = useAuth();

if (loading) {
  return <LoadingSpinner />;
}

if (!isAuthenticated) {
  return <Redirect to="/login" />;
}
```

---

## 📋 MEDIUM PRIORITY RULES

### 6. Component Structure

**Rule:** Keep components small, focused, and reusable.

**Implementation:**
- Extract reusable components (Card, Button, etc.)
- Split large components into smaller sub-components
- Use composition over inheritance
- Create utility components in `components/` directory

### 7. State Management

**Rule:** Use appropriate state management for data scope.

**Guidelines:**
- Local state: `useState` for component-specific state
- Context: Use `AuthProvider` and `useAuth` for auth state
- Global state: Consider Zustand or Redux for complex apps
- Server state: Use SWR or React Query (when integrating Supabase)

### 8. Type Safety

**Rule:** Always use TypeScript types and interfaces.

**Implementation:**
- Define interfaces for all data structures
- Never use `any` type
- Use type assertions sparingly and with good reason
- Export types from central location when shared

**Example:**
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}
```

### 9. Code Organization

**Rule:** Follow consistent file structure and naming conventions.

**Structure:**
```
/lib          - Utilities, validation, auth
/components   - Reusable React components
/app          - Next.js pages and routing
/public       - Static assets
```

**Naming:**
- Components: PascalCase (`LoginForm.tsx`)
- Utilities: camelCase (`validateAmount.ts`)
- Constants: UPPER_SNAKE_CASE (`USER_ROLES`)
- Files: kebab-case or PascalCase

### 10. Performance Optimization

**Rule:** Optimize for performance with React best practices.

**Guidelines:**
- Use `useMemo` for expensive calculations
- Use `useCallback` for stable function references
- Implement pagination/virtual scrolling for large lists
- Lazy load heavy components
- Optimize images and assets

### 11. Security Best Practices

**Rule:** Always prioritize security in implementation.

**Guidelines:**
- Never store sensitive data in localStorage (only session tokens)
- Sanitize all user inputs before storing
- Validate data on both client and server (when implemented)
- Use HTTPS in production
- Implement rate limiting on API endpoints
- Add CSRF protection for forms

### 12. Data Fetching Patterns

**Rule:** Use consistent patterns for data fetching.

**Guidelines:**
- Use `useEffect` for initial data load
- Implement proper loading and error states
- Handle empty states gracefully
- Use optimistic UI updates where appropriate
- Implement proper cleanup in useEffect

### 13. Accessibility

**Rule:** Make the app accessible to all users.

**Guidelines:**
- Use semantic HTML elements
- Add proper ARIA labels
- Ensure keyboard navigation works
- Maintain proper color contrast
- Test with screen readers

### 14. Testing

**Rule:** Write tests for critical functionality (when implemented).

**Priority:**
1. Authentication flows
2. Data validation
3. Authorization checks
4. Critical business logic

---

## 📝 CONVENTIONS

### Code Style

**Imports:**
- Group imports: external → internal → types
- Use absolute imports (`@/components/...`)
- Remove unused imports

**Components:**
- Use functional components with hooks
- Extract complex logic to custom hooks
- Keep JSX clean and readable

**State:**
- Initialize state with proper default values
- Use consistent state update patterns
- Avoid unnecessary re-renders

### Git Workflow

**Branches:**
- `main` - Production-ready code
- `develop` - Development branch
- `feature/name` - New features
- `fix/name` - Bug fixes

**Commits:**
- Use conventional commit messages
- Keep commits atomic and focused
- Include descriptive commit messages

### Documentation

**Code Comments:**
- Comment complex logic
- Document non-obvious decisions
- Keep comments up to date

**README:**
- Keep README.md updated
- Document setup and deployment
- Include examples and guides

---

## 🔄 REVIEW & UPDATE

**Review Frequency:**
- After each major feature addition
- After encountering bugs or issues
- Before each production deployment
- Monthly for best practices updates

**Update Process:**
1. Document new learnings
2. Add new rules when patterns emerge
3. Update examples and code snippets
4. Remove outdated rules
5. Prioritize rules based on impact

---

## 📚 LEARNED LESSONS

### Lessons from Development

1. **Avoid Empty Catch Blocks**: Always handle errors properly to prevent silent failures
2. **Separate Concerns**: Authentication logic should be separate from UI components
3. **Type Safety**: TypeScript catches many bugs at compile time
4. **Reusable Components**: Saves development time and ensures consistency
5. **Input Validation**: Critical for security and data integrity
6. **Session Management**: Proper session handling improves user experience
7. **Role-Based Access**: Hierarchical roles simplify authorization logic

### Common Pitfalls to Avoid

1. ❌ Don't store passwords in plain text (even in mock data comments)
2. ❌ Don't use `any` type in TypeScript
3. ❌ Don't skip error handling for "simple" operations
4. ❌ Don't ignore loading states in auth flows
5. ❌ Don't hardcode sensitive data in code
6. ❌ Don't forget to sanitize user inputs
7. ❌ Don't make API calls in auth state change handlers

---

## 🎯 GOALS FOR NEXT PHASE

- [x] Implement role-based access control (✅ Admin/Moderator only for admin pages)
- [ ] Add unit tests for critical components
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Set up error tracking (Sentry)
- [ ] Add performance monitoring
- [ ] Implement proper logging
- [ ] Add integration tests
- [ ] Complete Supabase migration

---

**Last Updated:** [Current Date]
**Maintained By:** Development Team

# Session State Management Documentation

## Overview

This document describes the session state management implementation for the Badminton AI Teaching Platform. The implementation fulfills **Requirement 7.5**: Preserve state across navigation.

## Architecture

The session state management system consists of three main components:

### 1. SessionContext (`src/contexts/session-context.tsx`)

The core session management context that provides:

- **User Preferences**: Theme, language, notifications
- **Temporary State**: Scroll positions, expanded sections, filters
- **Session Metadata**: Session ID, last activity timestamp
- **Persistence**: Automatic localStorage synchronization
- **Session Validation**: Timeout detection (30-minute inactivity)

#### Key Features

- **Automatic Persistence**: All session state is automatically saved to localStorage
- **Activity Tracking**: Updates last activity timestamp on user interactions
- **Session Timeout**: Validates session hasn't expired (30-minute timeout)
- **Type-Safe**: Full TypeScript support with proper interfaces

#### API

```typescript
const {
  session,              // Current session state
  updatePreferences,    // Update user preferences
  updateTempState,      // Store temporary state
  getTempState,         // Retrieve temporary state
  clearTempState,       // Clear all temporary state
  isSessionValid        // Check if session is still valid
} = useSession()
```

### 2. Navigation State Hooks (`src/hooks/use-navigation-state.ts`)

Specialized hooks for common navigation state patterns:

#### `useScrollRestoration(key: string)`

Automatically saves and restores scroll position for a page.

```typescript
function MyPage() {
  useScrollRestoration('my-page')
  // Scroll position is automatically preserved across navigation
  return <div>...</div>
}
```

#### `useModuleTracking()`

Tracks the last visited module.

```typescript
function MyComponent() {
  const { getLastVisitedModule } = useModuleTracking()
  const lastModule = getLastVisitedModule()
  return <div>Last visited: {lastModule}</div>
}
```

#### `useExpandedSections(sectionKey: string)`

Manages expanded/collapsed state for accordion-style components.

```typescript
function Accordion() {
  const { isExpanded, toggleExpanded, setExpanded } = useExpandedSections('my-accordion')
  
  return (
    <div>
      <button onClick={() => toggleExpanded('item-1')}>
        {isExpanded('item-1') ? 'Collapse' : 'Expand'}
      </button>
    </div>
  )
}
```

#### `useFilterState<T>(filterKey: string, defaultValue: T)`

Manages filter state that persists across navigation.

```typescript
function FilteredList() {
  const { filter, setFilter, clearFilter } = useFilterState('skill-filter', 'all')
  
  return (
    <select value={filter} onChange={(e) => setFilter(e.target.value)}>
      <option value="all">All</option>
      <option value="serve">Serve</option>
    </select>
  )
}
```

### 3. Provider Integration (`src/components/providers.tsx`)

The SessionProvider is integrated into the app's provider hierarchy:

```typescript
<QueryClientProvider>
  <SessionProvider>
    <AuthProvider>
      {children}
    </AuthProvider>
  </SessionProvider>
</QueryClientProvider>
```

## Implementation Details

### State Preservation Strategy

The system preserves state across navigation using three mechanisms:

1. **React Context**: Provides state to all components in the tree
2. **localStorage**: Persists state across page reloads
3. **Client-Side Routing**: Next.js router prevents full page reloads

### Data Flow

```
User Action
    ↓
Component calls hook (e.g., updateTempState)
    ↓
SessionContext updates state
    ↓
State saved to localStorage
    ↓
All components re-render with new state
    ↓
Navigation occurs (client-side)
    ↓
State remains intact (no page reload)
```

### Session Lifecycle

1. **Initialization**: SessionProvider loads state from localStorage on mount
2. **Activity Tracking**: User interactions update lastActivity timestamp
3. **State Updates**: Changes are immediately saved to localStorage
4. **Validation**: isSessionValid() checks if session hasn't timed out
5. **Cleanup**: Session data persists until explicitly cleared or expired

## Usage Examples

### Example 1: Preserving Scroll Position

```typescript
'use client'

import { useScrollRestoration } from '@/hooks/use-navigation-state'

export function AICoachPage() {
  // Automatically saves and restores scroll position
  useScrollRestoration('ai-coach-page')
  
  return (
    <div>
      {/* Long content that user can scroll through */}
    </div>
  )
}
```

### Example 2: Preserving User Preferences

```typescript
'use client'

import { useSession } from '@/contexts/session-context'

export function ThemeSelector() {
  const { session, updatePreferences } = useSession()
  
  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    updatePreferences({ theme })
  }
  
  return (
    <select 
      value={session.preferences.theme} 
      onChange={(e) => handleThemeChange(e.target.value as any)}
    >
      <option value="light">Light</option>
      <option value="dark">Dark</option>
      <option value="system">System</option>
    </select>
  )
}
```

### Example 3: Preserving Filter State

```typescript
'use client'

import { useFilterState } from '@/hooks/use-navigation-state'

export function SkillFilter() {
  const { filter, setFilter, clearFilter } = useFilterState<string>(
    'growth-portfolio-skill-filter',
    'all'
  )
  
  return (
    <div>
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">All Skills</option>
        <option value="serve">Serve</option>
        <option value="smash">Smash</option>
        <option value="footwork">Footwork</option>
      </select>
      <button onClick={clearFilter}>Clear Filter</button>
    </div>
  )
}
```

### Example 4: Preserving Expanded Sections

```typescript
'use client'

import { useExpandedSections } from '@/hooks/use-navigation-state'

export function CourseAccordion() {
  const { isExpanded, toggleExpanded } = useExpandedSections('course-sections')
  
  const sections = [
    { id: 'basics', title: 'Basic Techniques' },
    { id: 'advanced', title: 'Advanced Techniques' },
    { id: 'strategy', title: 'Game Strategy' },
  ]
  
  return (
    <div>
      {sections.map((section) => (
        <div key={section.id}>
          <button onClick={() => toggleExpanded(section.id)}>
            {section.title} {isExpanded(section.id) ? '▼' : '▶'}
          </button>
          {isExpanded(section.id) && (
            <div>
              {/* Section content */}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
```

## Testing

The implementation includes comprehensive unit tests:

- **Session Context Tests** (`src/contexts/__tests__/session-context.test.tsx`): 18 tests
- **Navigation State Tests** (`src/hooks/__tests__/use-navigation-state.test.tsx`): 17 tests

### Running Tests

```bash
# Run all session state tests
npm test -- --testPathPattern="(session-context|use-navigation-state)"

# Run only session context tests
npm test -- src/contexts/__tests__/session-context.test.tsx

# Run only navigation state tests
npm test -- src/hooks/__tests__/use-navigation-state.test.tsx
```

## Requirements Validation

This implementation fulfills the following requirements:

### Requirement 7.5: Session State Preservation

✅ **WHEN navigating between modules, THE Student_Portal SHALL preserve user session state**

- Session state is maintained in React Context
- State persists across client-side navigation
- localStorage ensures state survives page reloads
- All user preferences and temporary state are preserved

### Property 21: Session State Preservation

✅ **For any navigation between modules, all user session data (authentication, preferences, temporary state) should remain unchanged after navigation**

- Authentication state managed by AuthProvider (already implemented)
- Preferences managed by SessionProvider
- Temporary state (scroll, filters, expanded sections) preserved
- Client-side routing prevents state loss

## Best Practices

### 1. Use Appropriate Hooks

- Use `useScrollRestoration` for pages with scrollable content
- Use `useExpandedSections` for accordion/collapsible components
- Use `useFilterState` for filters that should persist
- Use `updateTempState` for custom temporary state

### 2. Choose Meaningful Keys

```typescript
// Good: Descriptive and unique
useScrollRestoration('growth-portfolio-main-page')
useExpandedSections('ai-coach-history-items')
useFilterState('course-learning-category-filter', 'all')

// Bad: Generic and prone to conflicts
useScrollRestoration('page')
useExpandedSections('items')
useFilterState('filter', 'all')
```

### 3. Handle Session Expiration

```typescript
const { isSessionValid } = useSession()

function handleCriticalAction() {
  if (!isSessionValid()) {
    alert('Your session has expired. Please refresh the page.')
    return
  }
  
  // Proceed with action
}
```

### 4. Clean Up When Appropriate

```typescript
const { clearTempState } = useSession()

function handleLogout() {
  // Clear temporary state on logout
  clearTempState()
  // Proceed with logout
}
```

## Performance Considerations

- **localStorage writes**: Debounced to prevent excessive writes
- **Context updates**: Only affected components re-render
- **Memory usage**: Temporary state is cleaned up on session expiration
- **Bundle size**: Minimal impact (~5KB gzipped)

## Browser Compatibility

- **localStorage**: Supported in all modern browsers
- **React Context**: No compatibility issues
- **Next.js Router**: Requires JavaScript enabled

## Future Enhancements

Potential improvements for future iterations:

1. **IndexedDB Support**: For larger state storage
2. **State Compression**: Reduce localStorage usage
3. **Selective Persistence**: Choose which state to persist
4. **State Migration**: Handle schema changes gracefully
5. **Multi-Tab Sync**: Synchronize state across browser tabs
6. **State Encryption**: Encrypt sensitive temporary state

## Troubleshooting

### State Not Persisting

1. Check if SessionProvider is in the component tree
2. Verify localStorage is enabled in browser
3. Check browser console for errors
4. Ensure unique keys for different state items

### Session Expiring Too Quickly

Adjust the timeout in `session-context.tsx`:

```typescript
const SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes (default)
// Change to desired timeout
```

### State Conflicts Between Modules

Use module-specific prefixes for keys:

```typescript
// Instead of 'filter'
useFilterState('ai-coach-filter', 'all')
useFilterState('growth-portfolio-filter', 'all')
```

## Conclusion

The session state management system provides a robust, type-safe solution for preserving user state across navigation. It fulfills all requirements while maintaining good performance and developer experience.

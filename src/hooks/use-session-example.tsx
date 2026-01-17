/**
 * Example usage of session state management hooks
 * This file demonstrates how to use the session context and navigation state hooks
 * in your components to preserve state across navigation.
 * 
 * Implements Requirement 7.5: Preserve state across navigation
 */

import { useSession } from '@/contexts/session-context'
import { 
  useScrollRestoration, 
  useModuleTracking, 
  useExpandedSections,
  useFilterState 
} from '@/hooks/use-navigation-state'

/**
 * Example 1: Using scroll restoration
 */
export function ExampleScrollComponent() {
  // Automatically saves and restores scroll position for this page
  useScrollRestoration('ai-coach-page')
  
  return (
    <div>
      {/* Your content here - scroll position will be preserved */}
    </div>
  )
}

/**
 * Example 2: Using user preferences
 */
export function ExamplePreferencesComponent() {
  const { session, updatePreferences } = useSession()
  
  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    updatePreferences({ theme })
  }
  
  return (
    <div>
      <p>Current theme: {session.preferences.theme}</p>
      <button onClick={() => handleThemeChange('dark')}>Dark Mode</button>
    </div>
  )
}

/**
 * Example 3: Using expanded sections state
 */
export function ExampleAccordionComponent() {
  const { isExpanded, toggleExpanded } = useExpandedSections('course-sections')
  
  const sections = ['section-1', 'section-2', 'section-3']
  
  return (
    <div>
      {sections.map((sectionId) => (
        <div key={sectionId}>
          <button onClick={() => toggleExpanded(sectionId)}>
            {isExpanded(sectionId) ? 'Collapse' : 'Expand'}
          </button>
          {isExpanded(sectionId) && (
            <div>Section content here</div>
          )}
        </div>
      ))}
    </div>
  )
}

/**
 * Example 4: Using filter state
 */
export function ExampleFilterComponent() {
  const { filter, setFilter, clearFilter } = useFilterState<string>('skill-filter', 'all')
  
  return (
    <div>
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">All Skills</option>
        <option value="serve">Serve</option>
        <option value="smash">Smash</option>
      </select>
      <button onClick={clearFilter}>Clear Filter</button>
    </div>
  )
}

/**
 * Example 5: Using module tracking
 */
export function ExampleModuleTrackingComponent() {
  const { getLastVisitedModule } = useModuleTracking()
  
  const lastModule = getLastVisitedModule()
  
  return (
    <div>
      <p>Last visited module: {lastModule || 'None'}</p>
    </div>
  )
}

/**
 * Example 6: Using temporary state
 */
export function ExampleTempStateComponent() {
  const { updateTempState, getTempState } = useSession()
  
  const handleSaveFormData = (data: any) => {
    // Save form data temporarily
    updateTempState('formData', data)
  }
  
  const handleLoadFormData = () => {
    // Retrieve saved form data
    const savedData = getTempState('formData')
    return savedData
  }
  
  return (
    <div>
      {/* Your form here */}
    </div>
  )
}

/**
 * Example 7: Checking session validity
 */
export function ExampleSessionValidityComponent() {
  const { isSessionValid } = useSession()
  
  const handleAction = () => {
    if (!isSessionValid()) {
      alert('Your session has expired. Please refresh the page.')
      return
    }
    
    // Proceed with action
  }
  
  return (
    <button onClick={handleAction}>Perform Action</button>
  )
}

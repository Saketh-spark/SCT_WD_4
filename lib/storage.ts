import { AppState, Task, TaskList } from './types'

const STORAGE_KEY = 'todo-app-state'

export const generateId = (): string => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID()
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

export const saveState = (state: AppState): void => {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.error('Failed to save state to localStorage:', error)
  }
}

export const getDefaultState = (): AppState => {
  const listIdMyDay = generateId()
  const listIdWork = generateId()
  const listIdPersonal = generateId()

  const defaultLists: TaskList[] = [
    {
      id: listIdMyDay,
      name: 'My Day',
      color: '#06b6d4', // cyan
      icon: 'Sun',
      taskIds: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: listIdWork,
      name: 'Work',
      color: '#7c3aed', // purple/accent
      icon: 'Briefcase',
      taskIds: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: listIdPersonal,
      name: 'Personal',
      color: '#ec4899', // pink
      icon: 'User',
      taskIds: [],
      createdAt: new Date().toISOString(),
    },
  ]

  const todayStr = new Date().toISOString().split('T')[0]

  const sampleTasks: Task[] = [
    {
      id: generateId(),
      title: 'Welcome to TaskFlow! 🚀',
      description: 'Explore lists, subtasks, priorities, and custom filters. This task is pinned to the top.',
      status: 'in-progress',
      priority: 'high',
      category: 'work',
      dueDate: todayStr,
      dueTime: '12:00',
      tags: ['tutorial', 'getting-started'],
      subtasks: [
        { id: generateId(), text: 'Add a new task', completed: false },
        { id: generateId(), text: 'Try custom list creation', completed: false },
        { id: generateId(), text: 'Mark a task as completed', completed: true },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
      isPinned: true,
    },
    {
      id: generateId(),
      title: 'Create my first custom list',
      description: 'Click the "+" button next to MY LISTS in the sidebar. Pick a name, select a vibrant color swatch, and confirm.',
      status: 'pending',
      priority: 'medium',
      category: 'personal',
      dueDate: todayStr,
      dueTime: '18:00',
      tags: ['organization'],
      subtasks: [],
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
      completedAt: null,
      isPinned: false,
    },
    {
      id: generateId(),
      title: 'Complete all pending tasks',
      description: 'When you check off the final task in a view, you will trigger a custom celebration toast!',
      status: 'completed',
      priority: 'urgent',
      category: 'other',
      dueDate: todayStr,
      dueTime: null,
      tags: ['celebration'],
      subtasks: [],
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      updatedAt: new Date(Date.now() - 7200000).toISOString(),
      completedAt: new Date().toISOString(),
      isPinned: false,
    },
  ]

  // Link tasks to lists
  defaultLists[0].taskIds = [sampleTasks[0].id, sampleTasks[1].id, sampleTasks[2].id] // My Day
  defaultLists[1].taskIds = [sampleTasks[0].id] // Work
  defaultLists[2].taskIds = [sampleTasks[1].id] // Personal

  return {
    tasks: sampleTasks,
    lists: defaultLists,
    activeListId: listIdMyDay, // Start on My Day list
    filterStatus: 'all',
    sortBy: 'createdAt',
    searchQuery: '',
    darkMode: true,
  }
}

export const loadState = (): AppState | null => {
  if (typeof window === 'undefined') return null
  try {
    const serializedState = localStorage.getItem(STORAGE_KEY)
    if (!serializedState) return null
    return JSON.parse(serializedState)
  } catch (error) {
    console.error('Failed to load state from localStorage:', error)
    return null
  }
}

export type Priority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'pending' | 'in-progress' | 'completed'
export type Category = 'personal' | 'work' | 'study' | 'health' | 'shopping' | 'other'
export type SortBy = 'createdAt' | 'dueDate' | 'priority' | 'alphabetical'
export type FilterStatus = 'all' | 'pending' | 'in-progress' | 'completed'

export interface SubTask {
  id: string
  text: string
  completed: boolean
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  category: Category
  dueDate: string | null        // ISO date string (YYYY-MM-DD)
  dueTime: string | null        // HH:MM format
  tags: string[]
  subtasks: SubTask[]
  createdAt: string             // ISO string
  updatedAt: string
  completedAt: string | null
  isPinned: boolean
}

export interface TaskList {
  id: string
  name: string
  color: string // Tailwind color class or hex string
  icon: string  // Lucide icon name
  taskIds: string[]
  createdAt: string
}

export interface AppState {
  tasks: Task[]
  lists: TaskList[]
  activeListId: string | null
  filterStatus: FilterStatus
  sortBy: SortBy
  searchQuery: string
  darkMode: boolean
}

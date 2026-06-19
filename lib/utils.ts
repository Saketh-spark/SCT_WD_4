import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Task, Priority, Category, SortBy } from './types'
import { 
  User, 
  Briefcase, 
  BookOpen, 
  Heart, 
  ShoppingBag, 
  Tag, 
  HelpCircle,
  LucideIcon 
} from 'lucide-react'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getLocalDateString = (date = new Date()): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const formatDate = (isoString: string | null): string => {
  if (!isoString) return ''
  
  // Normalize date portion for local timezone comparisons
  const datePart = isoString.split('T')[0]
  const today = getLocalDateString(new Date())
  
  const yesterdayDate = new Date()
  yesterdayDate.setDate(yesterdayDate.getDate() - 1)
  const yesterday = getLocalDateString(yesterdayDate)
  
  const tomorrowDate = new Date()
  tomorrowDate.setDate(tomorrowDate.getDate() + 1)
  const tomorrow = getLocalDateString(tomorrowDate)

  if (datePart === today) return 'Today'
  if (datePart === tomorrow) return 'Tomorrow'
  if (datePart === yesterday) return 'Yesterday'

  const dateObj = new Date(datePart + 'T00:00:00')
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })
}

export const formatTime = (timeStr: string | null): string => {
  if (!timeStr) return ''
  const [hoursStr, minutesStr] = timeStr.split(':')
  if (!hoursStr || !minutesStr) return ''
  
  const hours = parseInt(hoursStr, 10)
  const minutes = parseInt(minutesStr, 10)
  const ampm = hours >= 12 ? 'PM' : 'AM'
  const hour12 = hours % 12 || 12
  const formattedMinutes = String(minutes).padStart(2, '0')
  
  return `${hour12}:${formattedMinutes} ${ampm}`
}

export const isOverdue = (task: Task): boolean => {
  if (!task.dueDate || task.status === 'completed') return false
  const today = getLocalDateString(new Date())
  return task.dueDate < today
}

export const isDueToday = (task: Task): boolean => {
  if (!task.dueDate || task.status === 'completed') return false
  const today = getLocalDateString(new Date())
  return task.dueDate === today
}

export const isDueSoon = (task: Task): boolean => {
  if (!task.dueDate || task.status === 'completed') return false
  const today = getLocalDateString(new Date())
  const threeDaysFromNowDate = new Date()
  threeDaysFromNowDate.setDate(threeDaysFromNowDate.getDate() + 3)
  const threeDaysFromNow = getLocalDateString(threeDaysFromNowDate)
  
  return task.dueDate > today && task.dueDate <= threeDaysFromNow
}

export const getPriorityColor = (priority: Priority): string => {
  switch (priority) {
    case 'low':
      return 'text-accentGreen bg-accentGreen/10 border-accentGreen/25'
    case 'medium':
      return 'text-accentAmber bg-accentAmber/10 border-accentAmber/25'
    case 'high':
      return 'text-orange-500 bg-orange-500/10 border-orange-500/25'
    case 'urgent':
      return 'text-accentRed bg-accentRed/10 border-accentRed/25 animate-pulse'
    default:
      return 'text-textSecondary bg-white/5 border-white/10'
  }
}

export const getPriorityLabel = (priority: Priority): string => {
  switch (priority) {
    case 'low': return 'Low'
    case 'medium': return 'Medium'
    case 'high': return 'High'
    case 'urgent': return 'Urgent'
  }
}

export const getCategoryIcon = (category: Category): LucideIcon => {
  switch (category) {
    case 'personal': return User
    case 'work': return Briefcase
    case 'study': return BookOpen
    case 'health': return Heart
    case 'shopping': return ShoppingBag
    case 'other': return Tag
    default: return HelpCircle
  }
}

export const getCategoryColor = (category: Category): string => {
  switch (category) {
    case 'personal':
      return 'text-accentPink bg-accentPink/10 border-accentPink/20'
    case 'work':
      return 'text-accent bg-accent/10 border-accent/20'
    case 'study':
      return 'text-accentCyan bg-accentCyan/10 border-accentCyan/20'
    case 'health':
      return 'text-accentGreen bg-accentGreen/10 border-accentGreen/20'
    case 'shopping':
      return 'text-accentAmber bg-accentAmber/10 border-accentAmber/20'
    case 'other':
      return 'text-textSecondary bg-white/5 border-white/10'
    default:
      return 'text-textSecondary bg-white/5 border-white/10'
  }
}

export const sortTasks = (tasks: Task[], sortBy: SortBy): Task[] => {
  const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 }

  return [...tasks].sort((a, b) => {
    // Pinned tasks always float to the top
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1

    switch (sortBy) {
      case 'createdAt':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      
      case 'dueDate':
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        if (a.dueDate === b.dueDate) {
          // If due date is same, sort by due time
          if (!a.dueTime) return 1
          if (!b.dueTime) return -1
          return a.dueTime.localeCompare(b.dueTime)
        }
        return a.dueDate.localeCompare(b.dueDate)
      
      case 'priority':
        return priorityWeight[b.priority] - priorityWeight[a.priority]
      
      case 'alphabetical':
        return a.title.localeCompare(b.title)
      
      default:
        return 0
    }
  })
}

export const filterTasks = (tasks: Task[], statusFilter: string, searchQuery: string): Task[] => {
  return tasks.filter(task => {
    // 1. Status Filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'pending' && task.status !== 'pending') return false
      if (statusFilter === 'in-progress' && task.status !== 'in-progress') return false
      if (statusFilter === 'completed' && task.status !== 'completed') return false
    }

    // 2. Search Query Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      const titleMatches = task.title.toLowerCase().includes(query)
      const descMatches = task.description.toLowerCase().includes(query)
      const tagMatches = task.tags.some(tag => tag.toLowerCase().includes(query))
      const categoryMatches = task.category.toLowerCase().includes(query)
      
      if (!titleMatches && !descMatches && !tagMatches && !categoryMatches) {
        return false
      }
    }

    return true
  })
}

export const getCompletionPercentage = (tasks: Task[]): number => {
  if (tasks.length === 0) return 0
  const completed = tasks.filter(t => t.status === 'completed').length
  return Math.round((completed / tasks.length) * 100)
}

export const getSubtaskProgress = (task: Task) => {
  const total = task.subtasks.length
  const completed = task.subtasks.filter(s => s.completed).length
  return { completed, total }
}

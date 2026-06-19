'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Star, CheckCircle, Bell, User as UserIcon } from 'lucide-react'
import { AppState, Task, TaskList as ListType, FilterStatus, SortBy, TaskStatus } from '../lib/types'
import { getDefaultState, saveState, loadState, generateId } from '../lib/storage'
import { sortTasks, filterTasks, getLocalDateString } from '../lib/utils'
import Background from '../components/Background'
import Sidebar from '../components/Sidebar'
import StatsBar from '../components/StatsBar'
import TaskInput from '../components/TaskInput'
import FilterBar from '../components/FilterBar'
import TaskList from '../components/TaskList'
import EmptyState from '../components/EmptyState'
import EditModal from '../components/EditModal'

export default function Dashboard() {
  const [state, setState] = useState<AppState>(() => {
    // Return default state initially to prevent mismatch during hydration
    return getDefaultState()
  })
  
  const [isMounted, setIsMounted] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  // Modal State
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  
  // Custom Toast State
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'error' | 'info' }[]>([])
  
  // Custom Confetti State
  const [confetti, setConfetti] = useState<{ id: string; x: number; color: string; scale: number; delay: number; duration: number; angle: number }[]>([])

  // Layout state
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [activeSmartList, setActiveSmartList] = useState<FilterStatus | 'today' | 'upcoming' | null>(null)

  // 1. Hydrate state from localStorage on mount
  useEffect(() => {
    setIsMounted(true)
    const saved = loadState()
    if (saved) {
      setState(saved)
      if (saved.activeListId === null && !activeSmartList) {
        setActiveSmartList('all')
      }
    } else {
      setActiveSmartList('all')
    }
  }, [])

  // 2. Persist state to localStorage on changes
  useEffect(() => {
    if (isMounted) {
      saveState(state)
    }
  }, [state, isMounted])

  // Custom Toast Trigger
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = generateId()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }

  // Custom Confetti Celebration Burst
  const triggerConfetti = () => {
    const colors = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ec4899']
    const newParticles = Array.from({ length: 70 }).map((_, i) => ({
      id: generateId(),
      x: Math.random() * 100, // horizontal percentage
      color: colors[Math.floor(Math.random() * colors.length)],
      scale: Math.random() * 0.7 + 0.5,
      delay: Math.random() * 1.5,
      duration: Math.random() * 2 + 2, // 2s to 4s
      angle: Math.random() * 360
    }))
    setConfetti(newParticles)
    setTimeout(() => setConfetti([]), 6000)
  }

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcuts if user is typing in input or textarea
      const targetTag = (e.target as HTMLElement).tagName
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return
      }

      // N -> Focus Task Input (focus input box directly)
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault()
        const titleInput = document.querySelector('input[placeholder*="Add a new task"]') as HTMLInputElement
        if (titleInput) {
          titleInput.focus()
        }
      }

      // Ctrl+F -> Focus Search Bar
      if (e.key.toLowerCase() === 'f' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        const searchInput = document.querySelector('input[placeholder*="Search tasks"]') as HTMLInputElement
        if (searchInput) {
          searchInput.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Computed: Active List Details
  const activeList = useMemo(() => {
    if (state.activeListId === null) return null
    return state.lists.find(l => l.id === state.activeListId) || null
  }, [state.lists, state.activeListId])

  // Computed: Current List Title
  const listName = useMemo(() => {
    if (activeSmartList === 'all') return 'All Tasks'
    if (activeSmartList === 'today') return 'My Day'
    if (activeSmartList === 'upcoming') return 'Upcoming'
    if (activeSmartList === 'completed') return 'Completed Tasks'
    return activeList ? activeList.name : 'Tasks'
  }, [activeSmartList, activeList])

  // Computed: Current Date string for Header
  const headerDateStr = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    })
  }, [])

  // Filter & Sort Tasks in Current List View
  const displayedTasks = useMemo(() => {
    let tasksToProcess = [...state.tasks]

    // 1. Filter by Active List or Smart List
    if (activeSmartList) {
      const today = getLocalDateString(new Date())
      if (activeSmartList === 'today') {
        tasksToProcess = tasksToProcess.filter(t => t.dueDate === today)
      } else if (activeSmartList === 'upcoming') {
        const next7DaysDate = new Date()
        next7DaysDate.setDate(next7DaysDate.getDate() + 7)
        const next7Days = getLocalDateString(next7DaysDate)
        tasksToProcess = tasksToProcess.filter(t => t.dueDate && t.dueDate >= today && t.dueDate <= next7Days)
      } else if (activeSmartList === 'completed') {
        tasksToProcess = tasksToProcess.filter(t => t.status === 'completed')
      }
    } else if (state.activeListId && activeList) {
      tasksToProcess = tasksToProcess.filter(t => activeList.taskIds.includes(t.id))
    }

    // 2. Filter by status tabs (All, Pending, In Progress, Completed) and search query
    tasksToProcess = filterTasks(tasksToProcess, state.filterStatus, state.searchQuery)

    // 3. Sort tasks (Pinned tasks always float to the top)
    return sortTasks(tasksToProcess, state.sortBy)
  }, [state.tasks, state.activeListId, activeList, activeSmartList, state.filterStatus, state.searchQuery, state.sortBy])

  // Computed Counts for FilterBar Badges (based on current list context)
  const listCounts = useMemo(() => {
    let baseListTasks = [...state.tasks]
    if (activeSmartList) {
      const today = getLocalDateString(new Date())
      if (activeSmartList === 'today') {
        baseListTasks = baseListTasks.filter(t => t.dueDate === today)
      } else if (activeSmartList === 'upcoming') {
        const next7DaysDate = new Date()
        next7DaysDate.setDate(next7DaysDate.getDate() + 7)
        const next7Days = getLocalDateString(next7DaysDate)
        baseListTasks = baseListTasks.filter(t => t.dueDate && t.dueDate >= today && t.dueDate <= next7Days)
      } else if (activeSmartList === 'completed') {
        baseListTasks = baseListTasks.filter(t => t.status === 'completed')
      }
    } else if (state.activeListId && activeList) {
      baseListTasks = baseListTasks.filter(t => activeList.taskIds.includes(t.id))
    }

    if (state.searchQuery.trim()) {
      const query = state.searchQuery.toLowerCase().trim()
      baseListTasks = baseListTasks.filter(t => 
        t.title.toLowerCase().includes(query) || 
        t.description.toLowerCase().includes(query) ||
        t.tags.some(tag => tag.toLowerCase().includes(query)) ||
        t.category.toLowerCase().includes(query)
      )
    }

    return {
      all: baseListTasks.length,
      pending: baseListTasks.filter(t => t.status === 'pending').length,
      inProgress: baseListTasks.filter(t => t.status === 'in-progress').length,
      completed: baseListTasks.filter(t => t.status === 'completed').length
    }
  }, [state.tasks, state.activeListId, activeList, activeSmartList, state.searchQuery])

  // --- HANDLERS ---

  // Select list from Sidebar
  const handleSelectList = (id: string | null, smartList?: FilterStatus | 'today' | 'upcoming' | null) => {
    if (smartList) {
      setActiveSmartList(smartList)
      setState(prev => ({ ...prev, activeListId: null }))
    } else {
      setActiveSmartList(null)
      setState(prev => ({ ...prev, activeListId: id }))
    }
    setSidebarOpen(false) // Close mobile drawer
  }

  // Create task
  const handleAddTask = (partialTask: Partial<Task>) => {
    const today = getLocalDateString(new Date())
    const newTaskId = generateId()
    const fullTask: Task = {
      id: newTaskId,
      title: partialTask.title || 'Untitled Task',
      description: partialTask.description || '',
      status: partialTask.status || 'pending',
      priority: partialTask.priority || 'medium',
      category: partialTask.category || 'personal',
      dueDate: partialTask.dueDate || (activeSmartList === 'today' ? today : null),
      dueTime: partialTask.dueTime || null,
      tags: partialTask.tags || [],
      subtasks: partialTask.subtasks || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
      isPinned: false
    }

    setState(prev => {
      const updatedTasks = [...prev.tasks, fullTask]
      
      // Update list mapping
      const updatedLists = prev.lists.map(list => {
        if (prev.activeListId && list.id === prev.activeListId) {
          return { ...list, taskIds: [...list.taskIds, newTaskId] }
        }
        // If active on My Day smart list, also link to "My Day" list
        if (activeSmartList === 'today' && list.name === 'My Day') {
          return { ...list, taskIds: [...list.taskIds, newTaskId] }
        }
        return list
      })

      return {
        ...prev,
        tasks: updatedTasks,
        lists: updatedLists
      }
    })

    showToast('Task added!', 'success')
  }

  // Toggle/cycle task status: pending -> in-progress -> completed -> pending
  const handleToggleTask = (id: string) => {
    setState(prev => {
      // Find list context tasks to check for completion fireworks
      let viewTasksBeforeToggle = [...prev.tasks]
      if (prev.activeListId) {
        const activeListObj = prev.lists.find(l => l.id === prev.activeListId)
        if (activeListObj) viewTasksBeforeToggle = viewTasksBeforeToggle.filter(t => activeListObj.taskIds.includes(t.id))
      } else if (activeSmartList === 'today') {
        const today = getLocalDateString(new Date())
        viewTasksBeforeToggle = viewTasksBeforeToggle.filter(t => t.dueDate === today)
      } else if (activeSmartList === 'upcoming') {
        const today = getLocalDateString(new Date())
        const next7DaysDate = new Date()
        next7DaysDate.setDate(next7DaysDate.getDate() + 7)
        const next7Days = getLocalDateString(next7DaysDate)
        viewTasksBeforeToggle = viewTasksBeforeToggle.filter(t => t.dueDate && t.dueDate >= today && t.dueDate <= next7Days)
      }

      const activeTasksBefore = viewTasksBeforeToggle.filter(t => t.status !== 'completed' && t.id !== id)

      const updatedTasks = prev.tasks.map(task => {
        if (task.id === id) {
          let nextStatus: TaskStatus = 'pending'
          let completedAt: string | null = null

          if (task.status === 'pending') {
            nextStatus = 'in-progress'
          } else if (task.status === 'in-progress') {
            nextStatus = 'completed'
            completedAt = new Date().toISOString()
            showToast('Task completed ✓', 'success')
          } else if (task.status === 'completed') {
            nextStatus = 'pending'
            showToast('Task marked pending', 'info')
          }

          return {
            ...task,
            status: nextStatus,
            completedAt,
            updatedAt: new Date().toISOString()
          }
        }
        return task
      })

      // Check if this action completed the final pending task in current view
      const targetTask = prev.tasks.find(t => t.id === id)
      if (targetTask && targetTask.status !== 'completed' && activeTasksBefore.length === 0) {
        setTimeout(() => {
          triggerConfetti()
          showToast('All done! 🎉', 'success')
        }, 300)
      }

      return {
        ...prev,
        tasks: updatedTasks
      }
    })
  }

  // Edit task details
  const handleEditTask = (id: string, updates: Partial<Task>) => {
    setState(prev => {
      const updatedTasks = prev.tasks.map(task => {
        if (task.id === id) {
          return {
            ...task,
            ...updates,
            updatedAt: new Date().toISOString()
          }
        }
        return task
      })
      return {
        ...prev,
        tasks: updatedTasks
      }
    })
    showToast('Changes saved', 'success')
  }

  // Delete task
  const handleDeleteTask = (id: string) => {
    setState(prev => {
      const updatedTasks = prev.tasks.filter(t => t.id !== id)
      const updatedLists = prev.lists.map(list => ({
        ...list,
        taskIds: list.taskIds.filter(tid => tid !== id)
      }))
      return {
        ...prev,
        tasks: updatedTasks,
        lists: updatedLists
      }
    })
    showToast('Task deleted', 'info')
  }

  // Pin task toggle
  const handlePinTask = (id: string) => {
    setState(prev => {
      const updatedTasks = prev.tasks.map(task => {
        if (task.id === id) {
          return { ...task, isPinned: !task.isPinned }
        }
        return task
      })
      return {
        ...prev,
        tasks: updatedTasks
      }
    })
  }

  // Create list
  const handleCreateList = (name: string, color: string) => {
    const newListId = generateId()
    const newList: ListType = {
      id: newListId,
      name,
      color,
      icon: 'ListTodo',
      taskIds: [],
      createdAt: new Date().toISOString()
    }

    setState(prev => ({
      ...prev,
      lists: [...prev.lists, newList],
      activeListId: newListId
    }))
    setActiveSmartList(null)
    showToast(`List "${name}" created`, 'success')
  }

  // Delete list
  const handleDeleteList = (id: string) => {
    setState(prev => {
      const updatedLists = prev.lists.filter(l => l.id !== id)
      let nextActiveId = prev.activeListId
      let nextActiveSmart = activeSmartList

      if (prev.activeListId === id) {
        nextActiveId = null
        nextActiveSmart = 'all'
      }

      return {
        ...prev,
        lists: updatedLists,
        activeListId: nextActiveId
      }
    })
    if (state.activeListId === id) {
      setActiveSmartList('all')
    }
    showToast('List deleted', 'info')
  }

  // Task list reorder from drag-drop
  const handleReorderTasks = (newOrderedTasks: Task[]) => {
    setState(prev => {
      const displayedIds = new Set(newOrderedTasks.map(t => t.id))
      // Filter out tasks currently in view from global list, then merge
      const unchangedTasks = prev.tasks.filter(t => !displayedIds.has(t.id))
      
      // Keep reordered tasks at the front, preserving drag placement
      return {
        ...prev,
        tasks: [...newOrderedTasks, ...unchangedTasks]
      }
    })
  }

  // FilterBar events
  const handleFilterChange = (filter: FilterStatus) => {
    setState(prev => ({ ...prev, filterStatus: filter }))
  }

  const handleSortChange = (sort: SortBy) => {
    setState(prev => ({ ...prev, sortBy: sort }))
  }

  // Search input events from Sidebar
  const handleSearch = (query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }))
  }

  // Modal open helper
  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task)
    setIsEditModalOpen(true)
  }

  // Server side rendering check
  if (!isMounted) {
    return (
      <div className="h-screen w-screen bg-[#0a0a0f] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-textSecondary font-semibold">Loading TaskFlow...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bgPrimary relative">
      
      {/* Dynamic Confetti Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {confetti.map(p => (
          <motion.div
            key={p.id}
            initial={{ y: -20, x: `${p.x}vw`, rotate: p.angle, opacity: 1 }}
            animate={{ y: '105vh', rotate: p.angle + 720, opacity: 0 }}
            transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
            className="absolute w-3 h-3 rounded-sm"
            style={{ backgroundColor: p.color, scale: p.scale }}
          />
        ))}
      </div>

      {/* Sidebar Panel Navigation */}
      <Sidebar
        lists={state.lists}
        activeListId={state.activeListId}
        activeSmartList={activeSmartList}
        tasks={state.tasks}
        onSelectList={handleSelectList}
        onCreateList={handleCreateList}
        onDeleteList={handleDeleteList}
        searchQuery={state.searchQuery}
        onSearch={handleSearch}
        isOpenOnMobile={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      {/* Main Container Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <Background />

        {/* Header Bar */}
        <header className="sticky top-0 bg-bgPrimary/70 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between z-20 select-none">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white md:hidden transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-grotesk font-black text-2xl text-white tracking-wide">
                {listName}
              </h2>
              <p className="text-xs text-textSecondary font-semibold mt-0.5">
                {headerDateStr}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick stats indicators */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-[10px] font-bold uppercase tracking-wider text-textSecondary">
              <CheckCircle className="w-3.5 h-3.5 text-accentGreen" />
              <span>{state.tasks.filter(t => t.status === 'completed').length} Done</span>
            </div>
            
            <button className="p-2 rounded-xl bg-white/5 border border-white/5 text-textSecondary hover:text-white transition-colors relative">
              <Bell className="w-4 h-4" />
              {state.tasks.some(t => t.dueDate === getLocalDateString(new Date()) && t.status !== 'completed') && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accentRed rounded-full animate-ping" />
              )}
            </button>

            <div className="w-8 h-8 rounded-xl bg-accent/20 border border-accent/30 text-accentLight flex items-center justify-center shadow-lg font-bold text-xs select-none">
              <UserIcon className="w-4 h-4" />
            </div>
          </div>
        </header>

        {/* Scrollable Dashboard Body */}
        <main className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin relative z-10">
          <div className="max-w-5xl mx-auto w-full space-y-6">
            
            {/* Stats Summary Widget */}
            <StatsBar tasks={state.tasks} />

            {/* Task Add collapsible panel */}
            <TaskInput onAdd={handleAddTask} activeListId={state.activeListId} />

            {/* List filtering / layout view toggle sticky bar */}
            <FilterBar
              filterStatus={state.filterStatus}
              sortBy={state.sortBy}
              onFilterChange={handleFilterChange}
              onSortChange={handleSortChange}
              taskCounts={listCounts}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />

            {/* Task List items render */}
            {displayedTasks.length === 0 ? (
              <EmptyState
                filterStatus={state.filterStatus}
                searchQuery={state.searchQuery}
                listName={listName}
                onAddTaskClick={() => {
                  const inputEl = document.querySelector('input[placeholder*="Add a new task"]') as HTMLInputElement
                  if (inputEl) inputEl.focus()
                }}
              />
            ) : (
              <TaskList
                tasks={displayedTasks}
                viewMode={viewMode}
                onToggle={handleToggleTask}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteTask}
                onPin={handlePinTask}
                onReorderTasks={handleReorderTasks}
              />
            )}
          </div>
        </main>
      </div>

      {/* Edit Modal Overlays */}
      <EditModal
        task={editingTask}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setEditingTask(null)
        }}
        onSave={handleEditTask}
        onDelete={handleDeleteTask}
      />

      {/* Toast Notification HUD */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full select-none pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => {
            let bgClass = 'bg-bgSecondary/95 border-white/10 text-white'
            if (toast.type === 'success') bgClass = 'bg-bgSecondary/95 border-accentGreen/30 text-white'
            if (toast.type === 'error') bgClass = 'bg-bgSecondary/95 border-accentRed/30 text-white'
            if (toast.type === 'info') bgClass = 'bg-bgSecondary/95 border-accentCyan/30 text-white'

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                className={`p-4 rounded-2xl border shadow-2xl flex items-center justify-between gap-3 pointer-events-auto backdrop-blur-xl ${bgClass}`}
              >
                <div className="flex items-center gap-2">
                  {toast.type === 'success' && <div className="w-2 h-2 rounded-full bg-accentGreen shrink-0" />}
                  {toast.type === 'info' && <div className="w-2 h-2 rounded-full bg-accentCyan shrink-0" />}
                  {toast.type === 'error' && <div className="w-2 h-2 rounded-full bg-accentRed shrink-0" />}
                  <span className="text-xs font-semibold tracking-wide pr-2">{toast.message}</span>
                </div>
                <button
                  onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                  className="text-white/40 hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

    </div>
  )
}

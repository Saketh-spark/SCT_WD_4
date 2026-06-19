'use client'

import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CheckSquare, 
  Search, 
  Grid3X3, 
  Sun, 
  Calendar, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  X, 
  Check, 
  Briefcase, 
  User, 
  ListTodo 
} from 'lucide-react'
import { TaskList, Task, FilterStatus } from '../lib/types'
import { getLocalDateString } from '../lib/utils'
import { sidebarItem, staggerContainer } from '../lib/variants'

interface SidebarProps {
  lists: TaskList[]
  activeListId: string | null
  activeSmartList: FilterStatus | 'today' | 'upcoming' | null
  tasks: Task[]
  onSelectList: (id: string | null, smartList?: FilterStatus | 'today' | 'upcoming' | null) => void
  onCreateList: (name: string, color: string) => void
  onDeleteList: (id: string) => void
  searchQuery: string
  onSearch: (query: string) => void
  isOpenOnMobile?: boolean
  onCloseMobile?: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({
  lists,
  activeListId,
  activeSmartList,
  tasks,
  onSelectList,
  onCreateList,
  onDeleteList,
  searchQuery,
  onSearch,
  isOpenOnMobile = false,
  onCloseMobile
}) => {
  const [showAddList, setShowAddList] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [selectedColor, setSelectedColor] = useState('#7c3aed') // Default accent purple

  const colors = [
    '#7c3aed', // Accent Purple
    '#06b6d4', // Cyan
    '#10b981', // Green
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#ec4899', // Pink
  ]

  const today = getLocalDateString(new Date())

  // Computations for task counts
  const counts = useMemo(() => {
    const all = tasks.length
    
    const todayCount = tasks.filter(t => {
      if (!t.dueDate || t.status === 'completed') return false
      return t.dueDate === today
    }).length

    const upcomingCount = tasks.filter(t => {
      if (!t.dueDate || t.status === 'completed') return false
      const next7DaysDate = new Date()
      next7DaysDate.setDate(next7DaysDate.getDate() + 7)
      const next7Days = getLocalDateString(next7DaysDate)
      return t.dueDate >= today && t.dueDate <= next7Days
    }).length

    const completed = tasks.filter(t => t.status === 'completed').length

    return { all, today: todayCount, upcoming: upcomingCount, completed }
  }, [tasks, today])

  // Custom lists counts (incomplete tasks in each list)
  const listCounts = useMemo(() => {
    const map: Record<string, number> = {}
    lists.forEach(list => {
      map[list.id] = tasks.filter(t => 
        list.taskIds.includes(t.id) && t.status !== 'completed'
      ).length
    })
    return map
  }, [lists, tasks])

  // Stats for the bottom section
  const bottomStats = useMemo(() => {
    const totalCount = tasks.length
    const completedToday = tasks.filter(t => {
      if (t.status !== 'completed' || !t.completedAt) return false
      return t.completedAt.split('T')[0] === today
    }).length

    const activeToday = tasks.filter(t => {
      if (t.status === 'completed') return false
      return t.dueDate === today
    }).length

    const todayTotal = completedToday + activeToday
    const todayProgress = todayTotal > 0 ? Math.round((completedToday / todayTotal) * 100) : 0

    return { totalCount, completedToday, todayProgress }
  }, [tasks, today])

  // Handle list creation submit
  const handleCreateListSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newListName.trim()) return
    onCreateList(newListName.trim(), selectedColor)
    setNewListName('')
    setShowAddList(false)
  }

  // Sidebar component content
  const sidebarContent = (
    <div className="w-full h-full flex flex-col p-6 text-white overflow-y-auto">
      {/* Top section: Logo and Tagline */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent/20 rounded-xl border border-accent/30 text-accentLight shadow-lg">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-grotesk font-black text-xl leading-none text-white tracking-wide">
              TaskFlow
            </h1>
            <span className="text-[10px] text-textSecondary font-medium font-inter">
              Stay organized.
            </span>
          </div>
        </div>
        {/* Close drawer on mobile */}
        {onCloseMobile && (
          <button 
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white md:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Search Bar */}
      <motion.div 
        variants={sidebarItem}
        initial="hidden"
        animate="visible"
        className="mt-6 relative"
      >
        <Search className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search tasks, tags..."
          className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-8 text-xs text-white placeholder-white/20 focus:border-accentLight/60 focus:bg-white/[0.07] outline-none transition-all duration-200"
        />
        {searchQuery && (
          <button 
            onClick={() => onSearch('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-white/10 text-textSecondary hover:text-white transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </motion.div>

      {/* Smart Lists section */}
      <div className="mt-8">
        <h2 className="text-[10px] font-bold tracking-[0.2em] text-white/30 uppercase mb-3 px-1">
          Smart Lists
        </h2>
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-1"
        >
          {/* All Tasks */}
          <motion.div
            variants={sidebarItem}
            onClick={() => onSelectList(null, 'all')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 border ${
              activeSmartList === 'all'
                ? 'bg-accent/15 border-accent/20 text-white'
                : 'text-textSecondary hover:bg-white/5 border-transparent hover:text-white'
            }`}
          >
            <Grid3X3 className="w-4 h-4 text-accentLight" />
            <span className="text-xs font-semibold">All Tasks</span>
            <span className="ml-auto bg-white/10 text-white/60 text-[10px] px-2 py-0.5 rounded-full font-bold">
              {counts.all}
            </span>
          </motion.div>

          {/* Today */}
          <motion.div
            variants={sidebarItem}
            onClick={() => onSelectList(null, 'today')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 border ${
              activeSmartList === 'today'
                ? 'bg-accentAmber/15 border-accentAmber/25 text-white'
                : 'text-textSecondary hover:bg-white/5 border-transparent hover:text-white'
            }`}
          >
            <Sun className="w-4 h-4 text-accentAmber" />
            <span className="text-xs font-semibold">Today</span>
            <span className="ml-auto bg-accentAmber/10 text-accentAmber text-[10px] px-2 py-0.5 rounded-full font-bold">
              {counts.today}
            </span>
          </motion.div>

          {/* Upcoming */}
          <motion.div
            variants={sidebarItem}
            onClick={() => onSelectList(null, 'upcoming')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 border ${
              activeSmartList === 'upcoming'
                ? 'bg-accentCyan/15 border-accentCyan/25 text-white'
                : 'text-textSecondary hover:bg-white/5 border-transparent hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4 text-accentCyan" />
            <span className="text-xs font-semibold">Upcoming</span>
            <span className="ml-auto bg-accentCyan/10 text-accentCyan text-[10px] px-2 py-0.5 rounded-full font-bold">
              {counts.upcoming}
            </span>
          </motion.div>

          {/* Completed */}
          <motion.div
            variants={sidebarItem}
            onClick={() => onSelectList(null, 'completed')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 border ${
              activeSmartList === 'completed'
                ? 'bg-accentGreen/15 border-accentGreen/25 text-white'
                : 'text-textSecondary hover:bg-white/5 border-transparent hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-accentGreen" />
            <span className="text-xs font-semibold">Completed</span>
            <span className="ml-auto bg-accentGreen/10 text-accentGreen text-[10px] px-2 py-0.5 rounded-full font-bold">
              {counts.completed}
            </span>
          </motion.div>
        </motion.div>
      </div>

      {/* My Lists section */}
      <div className="mt-8 flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-[10px] font-bold tracking-[0.2em] text-white/30 uppercase">
            My Lists
          </h2>
          <button
            onClick={() => setShowAddList(!showAddList)}
            className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            title="Create list"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Add List Input Box */}
        <AnimatePresence>
          {showAddList && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreateListSubmit}
              className="px-1 mb-4 overflow-hidden space-y-3 bg-white/[0.02] border border-white/5 p-3 rounded-2xl"
            >
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name..."
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/20 focus:border-accentLight outline-none transition-colors"
              />
              
              {/* Color swatches */}
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className="w-4 h-4 rounded-full relative transition-transform hover:scale-110"
                      style={{ backgroundColor: c }}
                    >
                      {selectedColor === c && (
                        <span className="absolute inset-0 flex items-center justify-center text-[8px] text-white font-bold">
                          ✓
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowAddList(false)}
                    className="p-1.5 rounded-lg hover:bg-white/5 text-textSecondary"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <button
                    type="submit"
                    className="p-1.5 rounded-lg bg-accent text-white hover:bg-accentLight"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Lists List */}
        <div className="space-y-1 overflow-y-auto max-h-[200px] pr-1 scrollbar-thin flex-1">
          {lists.length === 0 ? (
            <div className="text-[11px] text-white/25 text-center py-6 italic select-none">
              No custom lists created.
            </div>
          ) : (
            lists.map((list) => {
              const isActive = activeListId === list.id && activeSmartList === null
              const taskCount = listCounts[list.id] || 0
              return (
                <div
                  key={list.id}
                  onClick={() => onSelectList(list.id, null)}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer border transition-all duration-200 select-none ${
                    isActive
                      ? 'bg-accent/15 border-accent/20 text-white'
                      : 'text-textSecondary hover:bg-white/5 border-transparent hover:text-white'
                  }`}
                >
                  <div 
                    className="w-2.5 h-2.5 rounded-full shrink-0" 
                    style={{ backgroundColor: list.color }}
                  />
                  <span className="text-xs font-semibold truncate max-w-[120px]">{list.name}</span>
                  
                  <div className="ml-auto flex items-center gap-2">
                    <span className="bg-white/10 text-white/60 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      {taskCount}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteList(list.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-accentRed/10 text-textSecondary hover:text-accentRed transition-all duration-200"
                      title="Delete list"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Bottom section: Stats Summary */}
      <div className="mt-auto border-t border-white/5 pt-4 space-y-3 select-none">
        <div className="flex justify-between items-center text-[10px] font-semibold text-textSecondary">
          <span>{bottomStats.totalCount} tasks total</span>
          <span className="font-grotesk text-accentLight">{bottomStats.completedToday} done today</span>
        </div>
        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-accent via-accentCyan to-accentGreen rounded-full transition-all duration-500 ease-out"
            style={{ width: `${bottomStats.todayProgress}%` }}
          />
        </div>
        <div className="text-[9px] text-white/30 text-center font-medium font-inter">
          Today's progress: {bottomStats.todayProgress}% completed
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      <AnimatePresence>
        {isOpenOnMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Panel */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-bgSecondary/95 md:bg-bgSecondary/80 backdrop-blur-xl border-r border-white/7 transition-transform duration-300 md:duration-0 ease-out md:translate-x-0 md:relative ${
          isOpenOnMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  )
}

export default Sidebar

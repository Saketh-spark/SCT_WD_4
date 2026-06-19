'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Calendar, 
  Clock, 
  Tag as TagIcon, 
  X, 
  AlertTriangle,
  User,
  Briefcase,
  BookOpen,
  Heart,
  ShoppingBag,
  ListTodo,
  Sparkles
} from 'lucide-react'
import { Task, Priority, Category, SubTask } from '../lib/types'
import { generateId } from '../lib/storage'
import { getLocalDateString } from '../lib/utils'

interface TaskInputProps {
  onAdd: (task: Partial<Task>) => void
  activeListId: string | null
}

export const TaskInput: React.FC<TaskInputProps> = ({ onAdd, activeListId }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [category, setCategory] = useState<Category>('personal')
  const [dueDate, setDueDate] = useState<string>('')
  const [dueTime, setDueTime] = useState<string>('')
  
  // Tag state
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  
  // Subtask state
  const [subtasks, setSubtasks] = useState<{ id: string; text: string; completed: boolean }[]>([])
  const [subtaskInput, setSubtaskInput] = useState('')

  // Validation Shake animation state
  const [shake, setShake] = useState(false)
  
  const formRef = useRef<HTMLFormElement>(null)

  // Collapse form when clicking outside (only if title is empty)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        formRef.current && 
        !formRef.current.contains(event.target as Node) && 
        title.trim() === '' && 
        description.trim() === '' &&
        subtasks.length === 0 &&
        tags.length === 0
      ) {
        setIsExpanded(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [title, description, subtasks, tags])

  // Handle Keyboard escape key to collapse
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCancel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Quick Date Selectors
  const setQuickDate = (type: 'today' | 'tomorrow' | 'nextWeek') => {
    const d = new Date()
    if (type === 'tomorrow') {
      d.setDate(d.getDate() + 1)
    } else if (type === 'nextWeek') {
      d.setDate(d.getDate() + 7)
    }
    setDueDate(getLocalDateString(d))
  }

  // Tags adder
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const cleanTag = tagInput.trim().toLowerCase()
      if (cleanTag && !tags.includes(cleanTag) && tags.length < 5) {
        setTags([...tags, cleanTag])
        setTagInput('')
      }
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove))
  }

  // Subtask adder
  const handleAddSubtask = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return
    e.preventDefault()
    
    const cleanText = subtaskInput.trim()
    if (cleanText && subtasks.length < 8) {
      setSubtasks([...subtasks, { id: generateId(), text: cleanText, completed: false }])
      setSubtaskInput('')
    }
  }

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter(s => s.id !== id))
  }

  // Submit task
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) {
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }

    const newTask: Partial<Task> = {
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
      dueDate: dueDate || null,
      dueTime: dueTime || null,
      tags,
      subtasks,
      status: 'pending',
    }

    onAdd(newTask)
    resetForm()
  }

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setPriority('medium')
    setCategory('personal')
    setDueDate('')
    setDueTime('')
    setTags([])
    setTagInput('')
    setSubtasks([])
    setSubtaskInput('')
    setIsExpanded(false)
  }

  const handleCancel = () => {
    resetForm()
  }

  // Categories helper list
  const categoryOptions = [
    { value: 'personal', label: 'Personal', icon: User },
    { value: 'work', label: 'Work', icon: Briefcase },
    { value: 'study', label: 'Study', icon: BookOpen },
    { value: 'health', label: 'Health', icon: Heart },
    { value: 'shopping', label: 'Shopping', icon: ShoppingBag },
    { value: 'other', label: 'Other', icon: Sparkles },
  ] as const

  return (
    <motion.form
      ref={formRef}
      onSubmit={handleSubmit}
      animate={shake ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
      transition={{ duration: 0.4 }}
      className={`w-full bg-white/[0.02] border border-white/10 rounded-2xl p-4 transition-all duration-300 relative ${
        isExpanded ? 'ring-1 ring-accent/30 bg-bgSecondary/60 shadow-[0_20px_40px_rgba(0,0,0,0.4)]' : 'hover:border-white/15'
      } mb-6`}
    >
      {/* Collapsed Input (Initial Task Entry) */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (!isExpanded) setIsExpanded(true)
          }}
          onFocus={() => setIsExpanded(true)}
          placeholder="Add a new task... press Enter or click +"
          className="w-full bg-transparent border-none py-2 text-white placeholder-white/25 focus:outline-none focus:ring-0 text-sm md:text-base font-semibold"
        />
        
        {!isExpanded && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => setIsExpanded(true)}
            className="p-2 rounded-xl bg-accent hover:bg-accentLight text-white shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
          </motion.button>
        )}
      </div>

      {/* Expanded Fields */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden mt-4 pt-4 border-t border-white/5 space-y-4"
          >
            {/* Description Textarea */}
            <div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add description..."
                rows={3}
                className="w-full bg-white/[0.02] border border-white/5 rounded-xl p-3 text-xs text-white placeholder-white/20 focus:border-accentLight focus:bg-white/[0.04] outline-none transition-all duration-200"
              />
            </div>

            {/* Row 1 — Priority Selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Priority</label>
              <div className="flex flex-wrap gap-2">
                {(['low', 'medium', 'high', 'urgent'] as Priority[]).map((p) => {
                  const isSelected = priority === p
                  let colorClass = ''
                  
                  if (p === 'low') colorClass = isSelected ? 'bg-accentGreen text-bgPrimary border-accentGreen' : 'border-accentGreen/30 text-accentGreen hover:bg-accentGreen/10'
                  else if (p === 'medium') colorClass = isSelected ? 'bg-accentAmber text-bgPrimary border-accentAmber' : 'border-accentAmber/30 text-accentAmber hover:bg-accentAmber/10'
                  else if (p === 'high') colorClass = isSelected ? 'bg-orange-500 text-bgPrimary border-orange-500' : 'border-orange-500/30 text-orange-500 hover:bg-orange-500/10'
                  else if (p === 'urgent') colorClass = isSelected ? 'bg-accentRed text-white border-accentRed font-bold' : 'border-accentRed/30 text-accentRed hover:bg-accentRed/10'

                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 uppercase tracking-wide ${colorClass}`}
                    >
                      {p}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Row 2 — Category Selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Category</label>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {categoryOptions.map((opt) => {
                  const CatIcon = opt.icon
                  const isSelected = category === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setCategory(opt.value)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition-all duration-200 ${
                        isSelected
                          ? 'bg-accent text-white border-accent shadow-md'
                          : 'bg-white/[0.01] border-white/5 text-textSecondary hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <CatIcon className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Row 3 — Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Due Date</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Calendar className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-accentLight transition-colors [color-scheme:dark]"
                    />
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setQuickDate('today')}
                      className="px-2 py-1.5 rounded-lg border border-white/5 hover:border-white/10 hover:bg-white/5 text-[10px] text-textSecondary hover:text-white"
                      title="Set to Today"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDate('tomorrow')}
                      className="px-2 py-1.5 rounded-lg border border-white/5 hover:border-white/10 hover:bg-white/5 text-[10px] text-textSecondary hover:text-white"
                      title="Set to Tomorrow"
                    >
                      Tom.
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Due Time</label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-accentLight transition-colors [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            {/* Row 4 — Tags Input & Dismissible Pills */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">
                Tags (Max 5)
              </label>
              <div className="relative">
                <TagIcon className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Type tag and press Enter..."
                  disabled={tags.length >= 5}
                  className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-accentLight transition-colors disabled:opacity-50"
                />
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1 bg-accent/15 border border-accent/25 text-accentLight text-[10px] font-semibold rounded-full px-2.5 py-0.5"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-accentRed text-white/40 transition-colors"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Row 5 — Subtasks list */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">
                Subtasks (Max 8)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <ListTodo className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={subtaskInput}
                    onChange={(e) => setSubtaskInput(e.target.value)}
                    onKeyDown={handleAddSubtask}
                    placeholder="Add subtask and press Enter..."
                    disabled={subtasks.length >= 8}
                    className="w-full bg-white/[0.02] border border-white/5 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-accentLight transition-colors disabled:opacity-50"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  disabled={subtasks.length >= 8}
                  className="px-3 rounded-xl bg-white/5 border border-white/5 text-textSecondary hover:text-white hover:bg-white/10 transition-colors text-xs font-semibold"
                >
                  Add
                </button>
              </div>
              {subtasks.length > 0 && (
                <div className="mt-2 rounded-xl bg-white/[0.01] border border-white/5 p-2 space-y-1.5">
                  {subtasks.map((st) => (
                    <div key={st.id} className="flex items-center justify-between text-xs px-2 py-1 bg-white/[0.02] rounded-lg">
                      <span className="text-white/80 select-none truncate pr-2">{st.text}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubtask(st.id)}
                        className="text-textSecondary hover:text-accentRed transition-colors p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Row 6 — Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/5">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 border border-white/10 rounded-xl text-xs font-semibold text-textSecondary hover:text-white hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-accent hover:bg-accentLight rounded-xl text-xs font-bold text-white shadow-lg transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Task
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.form>
  )
}

export default TaskInput

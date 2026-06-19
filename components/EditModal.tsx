'use client'

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Trash2, 
  Calendar, 
  Clock, 
  Tag as TagIcon, 
  Plus, 
  Check, 
  User, 
  Briefcase, 
  BookOpen, 
  Heart, 
  ShoppingBag, 
  Sparkles,
  HelpCircle,
  Clock3,
  Circle,
  CheckCircle2,
  ListTodo
} from 'lucide-react'
import { Task, Priority, Category, SubTask, TaskStatus } from '../lib/types'
import { generateId } from '../lib/storage'
import { getLocalDateString } from '../lib/utils'
import { modalBackdrop, modalContent } from '../lib/variants'

interface EditModalProps {
  task: Task | null
  isOpen: boolean
  onClose: () => void
  onSave: (id: string, updates: Partial<Task>) => void
  onDelete: (id: string) => void
}

export const EditModal: React.FC<EditModalProps> = ({
  task,
  isOpen,
  onClose,
  onSave,
  onDelete
}) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>('pending')
  const [priority, setPriority] = useState<Priority>('medium')
  const [category, setCategory] = useState<Category>('personal')
  const [dueDate, setDueDate] = useState<string>('')
  const [dueTime, setDueTime] = useState<string>('')
  
  // Tags
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  
  // Subtasks
  const [subtasks, setSubtasks] = useState<SubTask[]>([])
  const [subtaskInput, setSubtaskInput] = useState('')

  // Sync state with active task when modal opens/changes
  useEffect(() => {
    if (task && isOpen) {
      setTitle(task.title)
      setDescription(task.description)
      setStatus(task.status)
      setPriority(task.priority)
      setCategory(task.category)
      setDueDate(task.dueDate || '')
      setDueTime(task.dueTime || '')
      setTags([...task.tags])
      setSubtasks(task.subtasks.map(s => ({ ...s })))
    }
  }, [task, isOpen])

  // Key Event listeners (Escape to close, Ctrl+Enter to save)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return
      if (e.key === 'Escape') {
        onClose()
      }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        handleSaveSubmit()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, title, description, status, priority, category, dueDate, dueTime, tags, subtasks])

  if (!task || !isOpen) return null

  // Save changes
  const handleSaveSubmit = () => {
    if (!title.trim()) return

    const updates: Partial<Task> = {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      category,
      dueDate: dueDate || null,
      dueTime: dueTime || null,
      tags,
      subtasks,
      completedAt: status === 'completed' ? (task.completedAt || new Date().toISOString()) : null
    }

    onSave(task.id, updates)
    onClose()
  }

  // Tags handers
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

  // Subtasks handers
  const handleAddSubtask = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return
    e.preventDefault()
    
    const cleanText = subtaskInput.trim()
    if (cleanText && subtasks.length < 8) {
      setSubtasks([...subtasks, { id: generateId(), text: cleanText, completed: false }])
      setSubtaskInput('')
    }
  }

  const handleSubtaskStatusToggle = (subtaskId: string) => {
    setSubtasks(subtasks.map(s => 
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    ))
  }

  const handleSubtaskTextEdit = (subtaskId: string, text: string) => {
    setSubtasks(subtasks.map(s => 
      s.id === subtaskId ? { ...s, text } : s
    ))
  }

  const handleRemoveSubtask = (subtaskId: string) => {
    setSubtasks(subtasks.filter(s => s.id !== subtaskId))
  }

  const categoryOptions = [
    { value: 'personal', label: 'Personal', icon: User },
    { value: 'work', label: 'Work', icon: Briefcase },
    { value: 'study', label: 'Study', icon: BookOpen },
    { value: 'health', label: 'Health', icon: Heart },
    { value: 'shopping', label: 'Shopping', icon: ShoppingBag },
    { value: 'other', label: 'Other', icon: Sparkles },
  ] as const

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal Panel */}
          <motion.div
            variants={modalContent}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="w-full max-w-2xl bg-bgSecondary border border-white/10 rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.6)] p-6 md:p-8 z-10 relative overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <h2 className="font-grotesk font-bold text-xl text-white">Edit Task</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="py-6 space-y-5 max-h-[60vh] overflow-y-auto pr-1 scrollbar-thin">
              
              {/* Title input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title..."
                  className="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3 text-sm font-semibold text-white focus:border-accentLight focus:bg-white/[0.04] outline-none transition-all duration-200"
                />
              </div>

              {/* Description textarea */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details..."
                  rows={3}
                  className="w-full bg-white/[0.02] border border-white/10 rounded-xl p-3 text-xs text-white placeholder-white/20 focus:border-accentLight focus:bg-white/[0.04] outline-none transition-all duration-200"
                />
              </div>

              {/* Row: Status Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Status</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'pending', label: 'Pending', icon: Circle, color: 'text-accentAmber border-accentAmber/30 hover:bg-accentAmber/5', activeColor: 'bg-accentAmber text-bgPrimary border-accentAmber' },
                    { value: 'in-progress', label: 'In Progress', icon: Clock3, color: 'text-accentCyan border-accentCyan/30 hover:bg-accentCyan/5', activeColor: 'bg-accentCyan text-bgPrimary border-accentCyan' },
                    { value: 'completed', label: 'Completed', icon: CheckCircle2, color: 'text-accentGreen border-accentGreen/30 hover:bg-accentGreen/5', activeColor: 'bg-accentGreen text-bgPrimary border-accentGreen' }
                  ].map((sOpt) => {
                    const StatIcon = sOpt.icon
                    const isSelected = status === sOpt.value
                    return (
                      <button
                        key={sOpt.value}
                        type="button"
                        onClick={() => setStatus(sOpt.value as TaskStatus)}
                        className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                          isSelected ? sOpt.activeColor : sOpt.color
                        }`}
                      >
                        <StatIcon className="w-4 h-4 shrink-0" />
                        <span>{sOpt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Grid: Priority + Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Priority */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase font-inter">Priority</label>
                  <div className="flex gap-1.5 flex-wrap">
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
                          className={`flex-1 py-2 rounded-lg text-[10px] font-bold border uppercase tracking-wider transition-all duration-200 ${colorClass}`}
                        >
                          {p}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Category</label>
                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="w-full bg-white/[0.02] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-accentLight outline-none appearance-none"
                    >
                      {categoryOptions.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-bgSecondary text-white">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/40 text-[10px]">
                      ▼
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid: Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Due Date</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-white/[0.02] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-accentLight transition-colors [color-scheme:dark]"
                    />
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
                      className="w-full bg-white/[0.02] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-accentLight transition-colors [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>

              {/* Tags Editor */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Tags</label>
                <div className="relative">
                  <TagIcon className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder="Add tag and press Enter..."
                    disabled={tags.length >= 5}
                    className="w-full bg-white/[0.02] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-accentLight transition-colors disabled:opacity-50"
                  />
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="flex items-center gap-1 bg-accent/15 border border-accent/20 text-accentLight text-[10px] font-semibold rounded-full px-2.5 py-0.5"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:text-accentRed text-white/30"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Subtasks Editor */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold tracking-wider text-white/40 uppercase">Subtasks</label>
                
                <div className="space-y-2">
                  {subtasks.map((st) => (
                    <div 
                      key={st.id} 
                      className="flex items-center gap-3 px-3 py-2 bg-white/[0.02] border border-white/5 rounded-xl hover:border-white/10"
                    >
                      <button
                        type="button"
                        onClick={() => handleSubtaskStatusToggle(st.id)}
                        className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                          st.completed 
                            ? 'bg-accentGreen border-accentGreen text-bgPrimary' 
                            : 'border-white/20 hover:border-white/40'
                        }`}
                      >
                        {st.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </button>
                      
                      <input
                        type="text"
                        value={st.text}
                        onChange={(e) => handleSubtaskTextEdit(st.id, e.target.value)}
                        className={`bg-transparent border-none text-xs text-white outline-none flex-1 py-0.5 focus:ring-0 ${
                          st.completed ? 'line-through text-white/40' : ''
                        }`}
                      />
                      
                      <button
                        type="button"
                        onClick={() => handleRemoveSubtask(st.id)}
                        className="p-1 rounded text-textSecondary hover:text-accentRed transition-colors"
                        title="Delete subtask"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <ListTodo className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={subtaskInput}
                      onChange={(e) => setSubtaskInput(e.target.value)}
                      onKeyDown={handleAddSubtask}
                      placeholder="Add new subtask..."
                      disabled={subtasks.length >= 8}
                      className="w-full bg-white/[0.02] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-accentLight disabled:opacity-50"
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
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-4">
              <button
                type="button"
                onClick={() => {
                  onDelete(task.id)
                  onClose()
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-accentRed hover:bg-accentRed/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Task
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-white/10 rounded-xl text-xs font-semibold text-textSecondary hover:text-white hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveSubmit}
                  className="px-5 py-2 bg-accent hover:bg-accentLight hover:scale-[1.02] hover:shadow-[0_0_15px_rgba(124,58,237,0.4)] rounded-xl text-xs font-bold text-white transition-all"
                >
                  Save Changes
                </button>
              </div>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default EditModal

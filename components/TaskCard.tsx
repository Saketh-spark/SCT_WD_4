'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { 
  Pin, 
  Pencil, 
  Trash2, 
  RefreshCw, 
  Calendar, 
  Clock, 
  Check, 
  GripVertical,
  AlertCircle
} from 'lucide-react'
import { Task, TaskStatus } from '../lib/types'
import { 
  cn, 
  formatDate, 
  formatTime, 
  isOverdue, 
  isDueToday, 
  isDueSoon, 
  getPriorityColor, 
  getPriorityLabel, 
  getCategoryIcon, 
  getCategoryColor,
  getSubtaskProgress 
} from '../lib/utils'

interface TaskCardProps {
  task: Task
  onToggle: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onPin: (id: string) => void
  onStatusChange?: (id: string, status: TaskStatus) => void
  viewMode: 'list' | 'grid'
  
  // Drag and Drop props
  index: number
  onDragStart: (e: React.DragEvent, id: string) => void
  onDragOver: (e: React.DragEvent, id: string) => void
  onDrop: (e: React.DragEvent, id: string) => void
  onDragEnd: () => void
  draggedOverId: string | null
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  onPin,
  onStatusChange,
  viewMode,
  index,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  draggedOverId
}) => {
  const overdue = isOverdue(task)
  const dueToday = isDueToday(task)
  const dueSoon = isDueSoon(task)
  const isCompleted = task.status === 'completed'
  const isInProgress = task.status === 'in-progress'

  const { completed: subtaskCompleted, total: subtaskTotal } = getSubtaskProgress(task)
  const subtaskPercentage = subtaskTotal > 0 ? (subtaskCompleted / subtaskTotal) * 100 : 0

  const CategoryIcon = getCategoryIcon(task.category)

  // Cycle task status helper: pending -> in-progress -> completed -> pending
  const cycleStatus = () => {
    onToggle(task.id)
  }

  // Get status color for checkboxes
  const getCheckboxStyle = () => {
    if (isCompleted) {
      return 'bg-accentGreen border-accentGreen text-bgPrimary'
    }
    if (isInProgress) {
      return 'border-accentCyan bg-accentCyan/10 border-t-accentCyan border-r-accentCyan'
    }
    return 'border-white/20 bg-transparent hover:border-white/40'
  }

  // Date Chip Styling
  const getDateChipStyle = () => {
    if (overdue) return 'text-accentRed bg-accentRed/10 border-accentRed/20'
    if (dueToday) return 'text-accentAmber bg-accentAmber/10 border-accentAmber/20'
    if (dueSoon) return 'text-accentCyan bg-accentCyan/10 border-accentCyan/20'
    return 'text-textSecondary bg-white/5 border-white/5'
  }

  // Drag over class
  const isDraggedOver = draggedOverId === task.id

  const sharedCardContent = (
    <>
      {/* Drag Indicator Grip & Checkbox Container */}
      <div className="flex items-center gap-2.5 shrink-0 self-start mt-0.5">
        <div 
          className="opacity-0 group-hover:opacity-100 cursor-grab text-white/20 hover:text-white/40 active:cursor-grabbing p-0.5 transition-opacity duration-200"
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
        </div>
        
        {/* Custom Checkbox */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={cycleStatus}
          className={cn(
            "w-5.5 h-5.5 rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer",
            getCheckboxStyle()
          )}
        >
          {isCompleted && (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="animate-checkPop"
            >
              <Check className="w-3.5 h-3.5 stroke-[3.5]" />
            </motion.div>
          )}
          {isInProgress && (
            <div className="w-1.5 h-1.5 rounded-full bg-accentCyan" />
          )}
        </motion.button>
      </div>

      {/* Main Metadata Content Area */}
      <div className="flex-1 min-w-0">
        
        {/* Title Line */}
        <div className="flex items-start justify-between gap-2">
          <h4 className={cn(
            "font-grotesk font-bold text-sm tracking-wide transition-all duration-200 select-none break-words pr-4",
            isCompleted ? 'line-through text-textSecondary/50' : 'text-white'
          )}>
            {task.title}
          </h4>
          
          {/* Pinned Tag indicator */}
          {task.isPinned && (
            <Pin className="w-3.5 h-3.5 text-accentAmber fill-accentAmber shrink-0 mt-0.5 rotate-45" />
          )}
        </div>

        {/* Description */}
        {task.description && (
          <p className={cn(
            "text-xs mt-1 leading-relaxed line-clamp-2",
            isCompleted ? 'text-textSecondary/40' : 'text-textSecondary'
          )}>
            {task.description}
          </p>
        )}

        {/* Subtask Tracker */}
        {subtaskTotal > 0 && (
          <div className="mt-2.5 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-textSecondary font-semibold">
              <span>Subtasks: {subtaskCompleted}/{subtaskTotal}</span>
              <span>{Math.round(subtaskPercentage)}%</span>
            </div>
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-accentLight rounded-full transition-all duration-300" 
                style={{ width: `${subtaskPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Tag Badges Row */}
        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {task.tags.map(tag => (
              <span 
                key={tag} 
                className="text-[9px] font-bold bg-white/5 border border-white/10 rounded-full px-2 py-0.5 text-white/50 lowercase"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Info Badges Row */}
        <div className="flex flex-wrap items-center gap-2 mt-3.5">
          {/* Category Chip */}
          <span className={cn(
            "flex items-center gap-1.5 px-2 py-1 border rounded-lg text-[9px] font-semibold uppercase tracking-wider",
            getCategoryColor(task.category)
          )}>
            <CategoryIcon className="w-3 h-3" />
            <span>{task.category}</span>
          </span>

          {/* Date Chip */}
          {task.dueDate && (
            <span className={cn(
              "flex items-center gap-1 px-2 py-1 border rounded-lg text-[9px] font-semibold",
              getDateChipStyle()
            )}>
              {overdue ? <AlertCircle className="w-3 h-3 text-accentRed" /> : <Calendar className="w-3 h-3" />}
              <span>{formatDate(task.dueDate)}</span>
            </span>
          )}

          {/* Time Chip */}
          {task.dueTime && (
            <span className="flex items-center gap-1 px-2 py-1 bg-white/5 border border-white/5 text-textSecondary rounded-lg text-[9px] font-semibold">
              <Clock className="w-3 h-3" />
              <span>{formatTime(task.dueTime)}</span>
            </span>
          )}

          {/* Priority Chip */}
          <span className={cn(
            "px-2 py-1 border rounded-lg text-[9px] font-bold uppercase tracking-wider",
            getPriorityColor(task.priority)
          )}>
            {getPriorityLabel(task.priority)}
          </span>
        </div>

      </div>

      {/* Action Buttons (Fades/Slides on Hover) */}
      <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 self-center border-l border-white/5 pl-3 ml-2">
        {/* Pin */}
        <button
          onClick={() => onPin(task.id)}
          className={cn(
            "p-1.5 rounded-lg hover:bg-white/5 transition-colors",
            task.isPinned ? 'text-accentAmber' : 'text-textSecondary hover:text-white'
          )}
          title={task.isPinned ? "Unpin task" : "Pin task"}
        >
          <Pin className="w-3.5 h-3.5" />
        </button>

        {/* Edit */}
        <button
          onClick={() => onEdit(task)}
          className="p-1.5 rounded-lg hover:bg-white/5 text-textSecondary hover:text-white transition-colors"
          title="Edit task"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>

        {/* Delete */}
        <button
          onClick={() => onDelete(task.id)}
          className="p-1.5 rounded-lg hover:bg-accentRed/10 text-textSecondary hover:text-accentRed transition-colors"
          title="Delete task"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {/* Status cycling */}
        <button
          onClick={cycleStatus}
          className="p-1.5 rounded-lg hover:bg-white/5 text-textSecondary hover:text-accentLight transition-colors"
          title="Change Status"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  )

  if (viewMode === 'grid') {
    return (
      <div
        draggable
        onDragStart={(e) => onDragStart(e, task.id)}
        onDragOver={(e) => onDragOver(e, task.id)}
        onDragEnd={onDragEnd}
        onDrop={(e) => onDrop(e, task.id)}
        className={cn(
          "group flex flex-col justify-between p-5 rounded-2xl border bg-white/[0.025] hover:bg-white/[0.04] transition-all duration-300 relative select-none",
          isCompleted ? 'opacity-60 border-white/5' : 'border-white/7 hover:border-white/15 hover:shadow-lg',
          overdue ? 'border-accentRed/20 bg-accentRed/[0.01]' : '',
          task.isPinned ? 'border-accent/20 bg-accent/[0.01]' : '',
          isDraggedOver ? 'border-accent border-dashed border-2 opacity-50 scale-[0.98]' : ''
        )}
      >
        {/* Top actions line */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div 
              className="cursor-grab text-white/20 hover:text-white/40 active:cursor-grabbing p-0.5 transition-opacity"
              title="Drag to reorder"
            >
              <GripVertical className="w-4 h-4" />
            </div>
            
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={cycleStatus}
              className={cn(
                "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer",
                getCheckboxStyle()
              )}
            >
              {isCompleted && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="animate-checkPop">
                  <Check className="w-3 h-3 stroke-[3.5]" />
                </motion.div>
              )}
              {isInProgress && <div className="w-1.5 h-1.5 rounded-full bg-accentCyan" />}
            </motion.button>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onPin(task.id)}
              className={cn("p-1 rounded hover:bg-white/5", task.isPinned ? 'text-accentAmber' : 'text-textSecondary')}
            >
              <Pin className="w-3 h-3" />
            </button>
            <button onClick={() => onEdit(task)} className="p-1 rounded hover:bg-white/5 text-textSecondary hover:text-white">
              <Pencil className="w-3 h-3" />
            </button>
            <button onClick={() => onDelete(task.id)} className="p-1 rounded hover:bg-accentRed/10 text-textSecondary hover:text-accentRed">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Card info body */}
        <div className="flex-1 space-y-2.5">
          <h4 className={cn(
            "font-grotesk font-bold text-sm tracking-wide break-words",
            isCompleted ? 'line-through text-textSecondary/50' : 'text-white'
          )}>
            {task.title}
          </h4>

          {task.description && (
            <p className={cn(
              "text-xs leading-relaxed line-clamp-3",
              isCompleted ? 'text-textSecondary/40' : 'text-textSecondary'
            )}>
              {task.description}
            </p>
          )}

          {/* Subtasks progress inside grid card */}
          {subtaskTotal > 0 && (
            <div className="space-y-1.5 py-1">
              <div className="flex justify-between items-center text-[9px] text-textSecondary font-semibold">
                <span>Subtasks: {subtaskCompleted}/{subtaskTotal}</span>
                <span>{Math.round(subtaskPercentage)}%</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-accentLight rounded-full" style={{ width: `${subtaskPercentage}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Bottom tags + metadata chips inside grid card */}
        <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
          {task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {task.tags.map(tag => (
                <span key={tag} className="text-[8px] font-bold bg-white/5 border border-white/10 rounded-full px-2 py-0.5 text-white/40 lowercase">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className={cn("flex items-center gap-1 px-1.5 py-0.5 border rounded-md text-[8px] font-semibold uppercase tracking-wider", getCategoryColor(task.category))}>
              <CategoryIcon className="w-2.5 h-2.5" />
              <span>{task.category}</span>
            </span>

            {task.dueDate && (
              <span className={cn("flex items-center gap-1 px-1.5 py-0.5 border rounded-md text-[8px] font-semibold", getDateChipStyle())}>
                {overdue ? <AlertCircle className="w-2.5 h-2.5" /> : <Calendar className="w-2.5 h-2.5" />}
                <span>{formatDate(task.dueDate)}</span>
              </span>
            )}

            <span className={cn("px-1.5 py-0.5 border rounded-md text-[8px] font-bold uppercase tracking-wider", getPriorityColor(task.priority))}>
              {getPriorityLabel(task.priority)}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // Default: List View
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragOver={(e) => onDragOver(e, task.id)}
      onDragEnd={onDragEnd}
      onDrop={(e) => onDrop(e, task.id)}
      className={cn(
        "group flex items-start gap-4 px-5 py-4 rounded-2xl border transition-all duration-300 relative select-none",
        isCompleted ? 'opacity-60 border-white/5' : 'border-white/7 bg-white/[0.025] hover:border-white/15 hover:shadow-lg',
        overdue ? 'border-accentRed/20 bg-accentRed/[0.01]' : '',
        task.isPinned ? 'border-accent/25 bg-accent/[0.015]' : '',
        isDraggedOver ? 'border-accent border-dashed border-2 opacity-50 scale-[0.99] bg-accent/5' : ''
      )}
    >
      {sharedCardContent}
    </div>
  )
}

export default TaskCard

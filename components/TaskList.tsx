'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Pin } from 'lucide-react'
import { Task } from '../lib/types'
import TaskCard from './TaskCard'
import { staggerContainer, taskItem } from '../lib/variants'
import { cn } from '../lib/utils'

interface TaskListProps {
  tasks: Task[]
  onToggle: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onPin: (id: string) => void
  viewMode: 'list' | 'grid'
  onReorderTasks: (reorderedTasks: Task[]) => void
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  onPin,
  viewMode,
  onReorderTasks
}) => {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null)
  const [draggedOverId, setDraggedOverId] = useState<string | null>(null)

  // Separate pinned and unpinned tasks
  const pinnedTasks = tasks.filter(t => t.isPinned)
  const unpinnedTasks = tasks.filter(t => !t.isPinned)

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedTaskId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
  }

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault()
    if (draggedTaskId !== id) {
      setDraggedOverId(id)
    }
  }

  const handleDragEnd = () => {
    setDraggedTaskId(null)
    setDraggedOverId(null)
  }

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    const sourceId = e.dataTransfer.getData('text/plain') || draggedTaskId
    
    if (!sourceId || sourceId === targetId) {
      setDraggedTaskId(null)
      setDraggedOverId(null)
      return
    }

    const sourceIndex = tasks.findIndex(t => t.id === sourceId)
    const targetIndex = tasks.findIndex(t => t.id === targetId)

    if (sourceIndex !== -1 && targetIndex !== -1) {
      // Reorder tasks array
      const updatedTasks = [...tasks]
      const [removed] = updatedTasks.splice(sourceIndex, 1)
      updatedTasks.splice(targetIndex, 0, removed)
      
      onReorderTasks(updatedTasks)
    }

    setDraggedTaskId(null)
    setDraggedOverId(null)
  }

  // Renders a list/grid of tasks
  const renderTaskCards = (taskList: Task[], isPinnedGroup: boolean) => {
    return (
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className={cn(
          viewMode === 'grid' 
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" 
            : "space-y-3"
        )}
      >
        <AnimatePresence mode="popLayout">
          {taskList.map((task, idx) => (
            <motion.div
              key={task.id}
              variants={taskItem}
              layoutId={task.id}
              className="origin-center"
            >
              <TaskCard
                task={task}
                index={idx}
                viewMode={viewMode}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onPin={onPin}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onDragEnd={handleDragEnd}
                draggedOverId={draggedOverId}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    )
  }

  return (
    <div className="space-y-8 select-none">
      
      {/* Pinned Tasks Group */}
      {pinnedTasks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-accentAmber uppercase">
            <Pin className="w-3.5 h-3.5 fill-accentAmber rotate-45" />
            <span>Pinned Tasks</span>
          </div>
          {renderTaskCards(pinnedTasks, true)}
          <div className="border-b border-white/5 pt-3" />
        </div>
      )}

      {/* Standard Tasks Group */}
      <div className="space-y-3">
        {pinnedTasks.length > 0 && unpinnedTasks.length > 0 && (
          <div className="text-[10px] font-bold tracking-[0.2em] text-white/30 uppercase mb-3">
            Active Tasks
          </div>
        )}
        {unpinnedTasks.length > 0 ? (
          renderTaskCards(unpinnedTasks, false)
        ) : (
          pinnedTasks.length === 0 && (
            <div className="text-center py-8 text-xs text-textSecondary select-none">
              No active tasks.
            </div>
          )
        )}
      </div>

    </div>
  )
}

export default TaskList

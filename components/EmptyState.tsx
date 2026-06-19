'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { ClipboardList, Search, CheckCircle, Plus } from 'lucide-react'
import { FilterStatus } from '../lib/types'

interface EmptyStateProps {
  filterStatus: FilterStatus
  searchQuery: string
  listName: string
  onAddTaskClick?: () => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  filterStatus,
  searchQuery,
  listName,
  onAddTaskClick
}) => {
  // Determine text and icon based on current state
  let Icon = ClipboardList
  let title = 'No tasks here'
  let subtitle = 'Get started by adding a task below!'
  let iconColor = 'text-white/10'

  if (searchQuery.trim()) {
    Icon = Search
    title = `No results for "${searchQuery}"`
    subtitle = 'Try checking your spelling or searching for another term'
    iconColor = 'text-accentCyan/20'
  } else if (filterStatus === 'completed') {
    Icon = CheckCircle
    title = 'Nothing completed yet'
    subtitle = 'Tasks you check off will appear here. Keep ticking them off!'
    iconColor = 'text-accentGreen/20'
  } else if (filterStatus === 'in-progress') {
    Icon = ClipboardList
    title = 'No active tasks'
    subtitle = 'You have no tasks marked as in-progress. Start working on one!'
    iconColor = 'text-accentCyan/20'
  } else if (filterStatus === 'pending') {
    Icon = ClipboardList
    title = 'No pending tasks'
    subtitle = 'All tasks are either completed or in-progress. Great job!'
    iconColor = 'text-accentAmber/20'
  } else {
    // Default empty list
    title = `"${listName}" is empty`
    subtitle = 'Add tasks to this list to organize your day.'
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center text-center py-16 px-4 mt-8 select-none"
    >
      {/* Floating Icon Container */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ 
          duration: 3, 
          repeat: Infinity, 
          ease: 'easeInOut' 
        }}
        className={`p-6 rounded-3xl bg-white/[0.02] border border-white/5 shadow-2xl mb-6 ${iconColor}`}
      >
        <Icon className="w-16 h-16 stroke-[1.25]" />
      </motion.div>

      {/* Text Content */}
      <h3 className="font-grotesk font-bold text-xl text-white mb-2 tracking-wide">
        {title}
      </h3>
      <p className="text-textSecondary text-sm max-w-sm mb-8 leading-relaxed">
        {subtitle}
      </p>

      {/* Call to Action Button */}
      {onAddTaskClick && !searchQuery && (
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(124, 58, 237, 0.3)' }}
          whileTap={{ scale: 0.95 }}
          onClick={onAddTaskClick}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accentLight transition-colors duration-200"
        >
          <Plus className="w-4 h-4" />
          Add a task
        </motion.button>
      )}
    </motion.div>
  )
}

export default EmptyState

'use client'

import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Clock, Hourglass, ListTodo } from 'lucide-react'
import { Task } from '../lib/types'
import { getCompletionPercentage, isOverdue } from '../lib/utils'

interface StatsBarProps {
  tasks: Task[]
}

export const StatsBar: React.FC<StatsBarProps> = ({ tasks }) => {
  const stats = useMemo(() => {
    const total = tasks.length
    const pending = tasks.filter(t => t.status === 'pending').length
    const inProgress = tasks.filter(t => t.status === 'in-progress').length
    const completed = tasks.filter(t => t.status === 'completed').length
    const overdue = tasks.filter(t => isOverdue(t)).length
    const percentage = getCompletionPercentage(tasks)

    return { total, pending, inProgress, completed, overdue, percentage }
  }, [tasks])

  return (
    <div className="w-full bg-white/[0.02] border border-white/5 rounded-2xl p-5 mb-6 backdrop-blur-md">
      
      {/* 4 Stat Chips + Overdue Warning */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:items-center gap-3 mb-4">
        
        {/* Total Tasks */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 border border-white/5 flex-1 min-w-[120px]">
          <ListTodo className="w-5 h-5 text-white/60" />
          <div>
            <div className="text-xs text-textSecondary font-medium">Total</div>
            <div className="text-lg font-grotesk font-bold text-white">{stats.total}</div>
          </div>
        </div>

        {/* Pending */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-accentAmber/10 border border-accentAmber/20 flex-1 min-w-[120px]">
          <Hourglass className="w-5 h-5 text-accentAmber" />
          <div>
            <div className="text-xs text-accentAmber/80 font-medium">Pending</div>
            <div className="text-lg font-grotesk font-bold text-accentAmber">{stats.pending}</div>
          </div>
        </div>

        {/* In Progress */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-accentCyan/10 border border-accentCyan/20 flex-1 min-w-[120px]">
          <Clock className="w-5 h-5 text-accentCyan" />
          <div>
            <div className="text-xs text-accentCyan/80 font-medium">In Progress</div>
            <div className="text-lg font-grotesk font-bold text-accentCyan">{stats.inProgress}</div>
          </div>
        </div>

        {/* Completed */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-accentGreen/10 border border-accentGreen/20 flex-1 min-w-[120px]">
          <CheckCircle2 className="w-5 h-5 text-accentGreen" />
          <div>
            <div className="text-xs text-accentGreen/80 font-medium">Completed</div>
            <div className="text-lg font-grotesk font-bold text-accentGreen">{stats.completed}</div>
          </div>
        </div>

        {/* Overdue (If Any) */}
        {stats.overdue > 0 && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-accentRed/10 border border-accentRed/25 flex-1 lg:flex-initial min-w-[140px] animate-pulse cursor-default"
          >
            <AlertCircle className="w-5 h-5 text-accentRed" />
            <div>
              <div className="text-xs text-accentRed/80 font-medium">Overdue</div>
              <div className="text-lg font-grotesk font-bold text-accentRed">{stats.overdue}</div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Completion Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold">
          <span className="text-textSecondary">List Completion</span>
          <span className="text-accentLight font-grotesk">{stats.percentage}% complete</span>
        </div>
        
        <div className="w-full h-[6px] bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-accentCyan via-accentLight to-accentGreen rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${stats.percentage}%` }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
          />
        </div>
      </div>

    </div>
  )
}

export default StatsBar

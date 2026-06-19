'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Check, List, Grid3X3 } from 'lucide-react'
import { FilterStatus, SortBy } from '../lib/types'
import { scaleIn } from '../lib/variants'

interface FilterBarProps {
  filterStatus: FilterStatus
  sortBy: SortBy
  onFilterChange: (filter: FilterStatus) => void
  onSortChange: (sort: SortBy) => void
  taskCounts: {
    all: number
    pending: number
    inProgress: number
    completed: number
  }
  viewMode: 'list' | 'grid'
  onViewModeChange: (mode: 'list' | 'grid') => void
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filterStatus,
  sortBy,
  onFilterChange,
  onSortChange,
  taskCounts,
  viewMode,
  onViewModeChange
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const sortOptions = [
    { value: 'createdAt', label: 'Date Created' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'priority', label: 'Priority' },
    { value: 'alphabetical', label: 'Alphabetical' }
  ] as const

  const activeSortLabel = sortOptions.find(opt => opt.value === sortBy)?.label || 'Date Created'

  const filterTabs = [
    { value: 'all', label: 'All', count: taskCounts.all },
    { value: 'pending', label: 'Pending', count: taskCounts.pending },
    { value: 'in-progress', label: 'In Progress', count: taskCounts.inProgress },
    { value: 'completed', label: 'Completed', count: taskCounts.completed }
  ] as const

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 border-b border-white/5 bg-bgPrimary/60 backdrop-blur-md sticky top-0 z-20">
      
      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-thin">
        {filterTabs.map((tab) => {
          const isActive = filterStatus === tab.value
          return (
            <button
              key={tab.value}
              onClick={() => onFilterChange(tab.value)}
              className={`relative px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-200 flex items-center gap-2 border whitespace-nowrap ${
                isActive 
                  ? 'text-white border-accent/30' 
                  : 'text-textSecondary hover:text-white bg-white/[0.01] border-white/5 hover:bg-white/[0.04]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeFilterUnderline"
                  className="absolute inset-0 bg-accent/10 rounded-xl"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
              <span className={`relative z-10 text-[10px] px-1.5 py-0.5 rounded-full ${
                isActive ? 'bg-accent/20 text-accentLight' : 'bg-white/5 text-white/40'
              }`}>
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Controls: Sort and Layout View Mode */}
      <div className="flex items-center gap-3 self-end md:self-auto">
        {/* Sort Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-4 py-2 bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 rounded-xl text-sm font-medium text-white transition-colors"
          >
            <span>Sort: {activeSortLabel}</span>
            <ChevronDown className={`w-4 h-4 text-textSecondary transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </motion.button>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="absolute right-0 mt-2 w-48 rounded-xl bg-bgSecondary border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)] p-1 z-30 origin-top-right overflow-hidden backdrop-blur-xl"
              >
                {sortOptions.map((option) => {
                  const isSelected = sortBy === option.value
                  return (
                    <button
                      key={option.value}
                      onClick={() => {
                        onSortChange(option.value)
                        setDropdownOpen(false)
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                        isSelected 
                          ? 'bg-accent/15 text-white font-medium' 
                          : 'text-textSecondary hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span>{option.label}</span>
                      {isSelected && <Check className="w-4 h-4 text-accentLight" />}
                    </button>
                  )
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center bg-white/[0.02] border border-white/5 p-1 rounded-xl">
          <button
            onClick={() => onViewModeChange('list')}
            className={`p-1.5 rounded-lg transition-all duration-200 ${
              viewMode === 'list' 
                ? 'bg-accent text-white shadow-md' 
                : 'text-textSecondary hover:text-white'
            }`}
            title="List view"
          >
            <List className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => onViewModeChange('grid')}
            className={`p-1.5 rounded-lg transition-all duration-200 ${
              viewMode === 'grid' 
                ? 'bg-accent text-white shadow-md' 
                : 'text-textSecondary hover:text-white'
            }`}
            title="Grid view"
          >
            <Grid3X3 className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

    </div>
  )
}

export default FilterBar

'use client'

import React, { useRef, useEffect, useCallback } from 'react'
import { FiSend } from 'react-icons/fi'

interface InputBarProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isLoading: boolean
  maxLength?: number
}

export default function InputBar({ value, onChange, onSubmit, isLoading, maxLength = 2000 }: InputBarProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      const maxHeight = 120
      textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
    }
  }, [])

  useEffect(() => {
    adjustHeight()
  }, [value, adjustHeight])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (value.trim() && !isLoading) {
        onSubmit()
      }
    }
  }

  const charCount = value.length
  const isOverLimit = charCount > maxLength
  const canSubmit = value.trim().length > 0 && !isLoading && !isOverLimit

  return (
    <div className="border-t border-border bg-background/80 backdrop-blur-[16px]">
      <div className="max-w-3xl mx-auto px-4 py-3">
        <div className="flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your use case..."
              disabled={isLoading}
              rows={1}
              className="w-full resize-none bg-card/80 backdrop-blur-[16px] border border-border/60 rounded-[0.875rem] px-4 py-3 pr-16 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-border transition-all leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            />
            <div className="absolute right-3 bottom-2 flex items-center gap-2">
              <span className={`text-[10px] tabular-nums ${isOverLimit ? 'text-red-500' : 'text-muted-foreground/60'}`}>
                {charCount > 0 ? `${charCount}/${maxLength}` : ''}
              </span>
            </div>
          </div>
          <button
            onClick={onSubmit}
            disabled={!canSubmit}
            className="flex items-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-[0.875rem] text-sm font-medium hover:bg-primary/90 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm hover:shadow-md flex-shrink-0"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                <span className="hidden sm:inline">Analyzing...</span>
              </>
            ) : (
              <>
                <FiSend className="h-4 w-4" />
                <span className="hidden sm:inline">Get Recommendation</span>
              </>
            )}
          </button>
        </div>
        <p className="text-[10px] text-muted-foreground/60 mt-1.5 ml-1">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}

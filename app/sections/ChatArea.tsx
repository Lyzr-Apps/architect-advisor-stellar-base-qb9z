'use client'

import React, { useEffect, useRef } from 'react'
import { FiCopy, FiCheck, FiUser, FiCpu, FiZap, FiMessageSquare, FiLayers, FiDatabase } from 'react-icons/fi'
import { ScrollArea } from '@/components/ui/scroll-area'
import AgentResponseCard, { type AgentResult } from './AgentResponseCard'

export interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  parsedData?: AgentResult | null
  timestamp: Date
  isError?: boolean
}

interface ChatAreaProps {
  messages: ChatMessage[]
  isLoading: boolean
  onSelectPrompt: (prompt: string) => void
  showSampleData: boolean
}

const EXAMPLE_PROMPTS = [
  'Support chatbot that answers from docs and creates tickets',
  'Multi-source data analysis agent with Slack notifications',
  'Content generation pipeline with human approval workflow',
  'Customer onboarding assistant with CRM integration',
]

const CAPABILITIES = [
  { icon: FiLayers, text: 'Architecture pattern recommendations' },
  { icon: FiCpu, text: 'Model selection with reasoning' },
  { icon: FiDatabase, text: 'Knowledge base configuration' },
  { icon: FiZap, text: 'Tool and integration mapping' },
]

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm leading-relaxed">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function WelcomeCard({ onSelectPrompt }: { onSelectPrompt: (prompt: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-12">
      <div className="max-w-lg w-full text-center space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-3">
            <FiCpu className="h-7 w-7 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Welcome to Architecture Advisor</h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
            Describe your use case and get expert recommendations for your Lyzr Agent Studio configuration, including architecture pattern, model selection, and tool requirements.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Try an example</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EXAMPLE_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => onSelectPrompt(prompt)}
                className="text-left px-3.5 py-3 rounded-[0.875rem] bg-card/80 backdrop-blur-[16px] border border-border/60 text-sm text-foreground leading-relaxed hover:bg-accent hover:border-border transition-all duration-200 shadow-sm"
              >
                <FiMessageSquare className="h-3.5 w-3.5 text-muted-foreground mb-1.5" />
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
            {CAPABILITIES.map((cap, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <cap.icon className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{cap.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function UserMessage({ message }: { message: ChatMessage }) {
  return (
    <div className="flex justify-end mb-4">
      <div className="flex items-start gap-2.5 max-w-[80%]">
        <div className="bg-primary text-primary-foreground rounded-[0.875rem] rounded-tr-sm px-4 py-3 shadow-sm">
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary flex items-center justify-center mt-0.5">
          <FiUser className="h-3.5 w-3.5 text-primary-foreground" />
        </div>
      </div>
    </div>
  )
}

function AgentMessage({ message }: { message: ChatMessage }) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    const textToCopy = message.parsedData
      ? JSON.stringify(message.parsedData, null, 2)
      : message.content
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  return (
    <div className="flex justify-start mb-4">
      <div className="flex items-start gap-2.5 max-w-[90%] w-full">
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-secondary flex items-center justify-center mt-0.5">
          <FiCpu className="h-3.5 w-3.5 text-foreground" />
        </div>
        <div className={`flex-1 rounded-[0.875rem] rounded-tl-sm px-4 py-3 shadow-sm border ${message.isError ? 'bg-red-50 border-red-200' : 'bg-card/80 backdrop-blur-[16px] border-border/60'}`}>
          <div className="flex items-start justify-between gap-2 mb-1">
            <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
              {message.isError ? 'Error' : 'Architecture Advisor'}
            </span>
            <button
              onClick={handleCopy}
              className="p-1 rounded hover:bg-accent transition-colors text-muted-foreground hover:text-foreground flex-shrink-0"
              title="Copy response"
            >
              {copied ? <FiCheck className="h-3.5 w-3.5 text-emerald-600" /> : <FiCopy className="h-3.5 w-3.5" />}
            </button>
          </div>

          {message.parsedData ? (
            <AgentResponseCard data={message.parsedData} />
          ) : (
            <div className="text-sm text-foreground leading-relaxed">
              {renderMarkdown(message.content)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function LoadingBubble() {
  return (
    <div className="flex justify-start mb-4">
      <div className="flex items-start gap-2.5">
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-secondary flex items-center justify-center mt-0.5">
          <FiCpu className="h-3.5 w-3.5 text-foreground animate-pulse" />
        </div>
        <div className="bg-card/80 backdrop-blur-[16px] border border-border/60 rounded-[0.875rem] rounded-tl-sm px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-sm text-muted-foreground">Analyzing your use case...</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ChatArea({ messages, isLoading, onSelectPrompt, showSampleData }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const hasMessages = messages.length > 0 || showSampleData

  return (
    <ScrollArea className="flex-1 h-full">
      <div className="max-w-3xl mx-auto px-4 py-6">
        {!hasMessages ? (
          <WelcomeCard onSelectPrompt={onSelectPrompt} />
        ) : (
          <div>
            {messages.map((msg) => (
              msg.role === 'user'
                ? <UserMessage key={msg.id} message={msg} />
                : <AgentMessage key={msg.id} message={msg} />
            ))}
            {isLoading && <LoadingBubble />}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}

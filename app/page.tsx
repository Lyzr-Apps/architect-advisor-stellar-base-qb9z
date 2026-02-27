'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { FiMenu, FiTrash2, FiCpu, FiActivity } from 'react-icons/fi'
import Sidebar from './sections/Sidebar'
import ChatArea, { type ChatMessage } from './sections/ChatArea'
import InputBar from './sections/InputBar'
import { type AgentResult } from './sections/AgentResponseCard'

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Constants ---
const AGENT_ID = '69a165ecab22a757873598e8'

const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    id: 'sample-user-1',
    role: 'user',
    content: 'I need a support chatbot that answers questions from our documentation and creates support tickets when it can\'t resolve an issue.',
    timestamp: new Date(),
  },
  {
    id: 'sample-agent-1',
    role: 'agent',
    content: '',
    parsedData: {
      recommendation_type: 'architecture_recommendation',
      architecture_pattern: 'Manager-Subagent',
      pattern_reasoning: 'A Manager-Subagent pattern is ideal here because you need two distinct capabilities: (1) answering questions from documentation via RAG and (2) creating support tickets via a ticketing tool. A manager agent can route user queries to the appropriate sub-agent based on intent.',
      agents_table: [
        { name: 'Support Manager', type: 'Manager', role: 'Routes user queries to the appropriate sub-agent based on intent classification', model: 'gpt-4o-mini', provider: 'OpenAI', temperature: '0.3', top_p: '0.9', model_reasoning: 'GPT-4o-mini is cost-effective for intent classification and routing tasks' },
        { name: 'Doc Answerer', type: 'Sub-agent', role: 'Retrieves relevant documentation and generates accurate answers', model: 'gpt-4o', provider: 'OpenAI', temperature: '0.2', top_p: '0.85', model_reasoning: 'GPT-4o provides high accuracy for RAG-based question answering with complex documentation' },
        { name: 'Ticket Creator', type: 'Sub-agent', role: 'Creates support tickets with structured data when issues cannot be resolved', model: 'gpt-4o-mini', provider: 'OpenAI', temperature: '0.1', top_p: '0.9', model_reasoning: 'Lower temperature ensures consistent, structured ticket creation' },
      ],
      kb_recommendation: {
        needed: 'Yes',
        documents_to_upload: 'Upload your product documentation, FAQ pages, troubleshooting guides, and any internal knowledge base articles.',
        configuration_tips: 'Use chunking with 512 token chunks and 50 token overlap for documentation. Enable semantic search for better retrieval accuracy.',
        kb_vs_instructions: 'Use KB for factual documentation content. Use agent instructions for tone, formatting rules, and escalation policies.',
      },
      tools_required: [
        { tool_name: 'Zendesk', actions: 'Create Ticket, Update Ticket, Get Ticket Status', configuration_notes: 'Configure API key and set default ticket priority to "Medium"' },
        { tool_name: 'Slack', actions: 'Send Notification', configuration_notes: 'Set up webhook for escalation notifications to the support channel' },
      ],
      reasoning: {
        architecture_choice: 'The Manager-Subagent pattern separates concerns between query understanding and action execution, making the system more maintainable and easier to debug.',
        tradeoffs: 'Slightly higher latency due to routing step, but better accuracy and maintainability. Each sub-agent can be independently tuned and updated.',
        scalability: 'Easy to add new sub-agents for additional capabilities (e.g., billing queries, account management) without modifying existing agents.',
        cost_considerations: 'Using GPT-4o-mini for routing and ticket creation keeps costs low. GPT-4o is only used for the RAG answering agent where accuracy is critical.',
      },
      summary: 'A Manager-Subagent architecture with 3 agents: a routing manager, a RAG-powered documentation answerer, and a ticket creation agent. This provides clean separation of concerns with cost-effective model selection.',
    },
    timestamp: new Date(),
  },
]

// --- Parse Agent Response ---
function parseAgentResponse(result: any): { parsedData: AgentResult | null; textContent: string } {
  if (!result) return { parsedData: null, textContent: 'No response received.' }

  const agentResult = result?.response?.result

  if (!agentResult) {
    const msg = result?.response?.message ?? result?.error ?? 'Empty response'
    return { parsedData: null, textContent: typeof msg === 'string' ? msg : JSON.stringify(msg) }
  }

  let parsed: AgentResult | null = null

  if (typeof agentResult === 'string') {
    try {
      const obj = JSON.parse(agentResult)
      if (obj && typeof obj === 'object') {
        parsed = obj as AgentResult
      }
    } catch {
      return { parsedData: null, textContent: agentResult }
    }
  } else if (typeof agentResult === 'object') {
    if (agentResult.recommendation_type) {
      parsed = agentResult as AgentResult
    } else if (agentResult.result && typeof agentResult.result === 'object') {
      parsed = agentResult.result as AgentResult
    } else if (agentResult.text && typeof agentResult.text === 'string') {
      try {
        const obj = JSON.parse(agentResult.text)
        if (obj && typeof obj === 'object') {
          parsed = obj as AgentResult
        }
      } catch {
        return { parsedData: null, textContent: agentResult.text }
      }
    } else if (agentResult.architecture_pattern || agentResult.agents_table || agentResult.summary) {
      parsed = agentResult as AgentResult
    } else {
      const keys = Object.keys(agentResult)
      if (keys.length > 0) {
        parsed = agentResult as AgentResult
      }
    }
  }

  if (parsed) {
    return { parsedData: parsed, textContent: parsed?.summary ?? JSON.stringify(parsed) }
  }

  const fallbackText = typeof agentResult === 'string' ? agentResult : JSON.stringify(agentResult, null, 2)
  return { parsedData: null, textContent: fallbackText }
}

// --- Main Page ---
export default function Page() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sessionId] = useState(() => {
    if (typeof window !== 'undefined') {
      return crypto.randomUUID()
    }
    return 'default-session'
  })

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      setSidebarOpen(true)
    }
  }, [])

  const displayMessages = showSampleData && messages.length === 0 ? SAMPLE_MESSAGES : messages

  const handleSelectPrompt = useCallback((prompt: string) => {
    setInputValue(prompt)
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarOpen(false)
    }
  }, [])

  const handleSubmit = useCallback(async () => {
    const trimmed = inputValue.trim()
    if (!trimmed || isLoading) return

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMsg])
    setInputValue('')
    setIsLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(trimmed, AGENT_ID, { session_id: sessionId })

      const { parsedData, textContent } = parseAgentResponse(result)

      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        role: 'agent',
        content: textContent,
        parsedData,
        timestamp: new Date(),
        isError: !result?.success,
      }

      setMessages(prev => [...prev, agentMsg])
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'agent',
        content: err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.',
        parsedData: null,
        timestamp: new Date(),
        isError: true,
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
      setActiveAgentId(null)
    }
  }, [inputValue, isLoading, sessionId])

  const handleClearChat = useCallback(() => {
    setMessages([])
    setShowSampleData(false)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen h-screen flex flex-col bg-gradient-to-br from-[hsl(210,20%,97%)] via-[hsl(220,25%,95%)] to-[hsl(230,15%,97%)] text-foreground">
        {/* Header */}
        <header className="flex-shrink-0 border-b border-border bg-background/80 backdrop-blur-[16px] z-20">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-accent transition-colors text-foreground"
                title="Toggle sidebar"
              >
                <FiMenu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-foreground leading-tight">Architecture Advisor</h1>
                <p className="text-xs text-muted-foreground leading-tight">Design the right agent architecture for Lyzr Studio</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label htmlFor="sample-toggle" className="text-xs text-muted-foreground font-medium cursor-pointer select-none">
                  Sample Data
                </label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                />
              </div>
              <button
                onClick={handleClearChat}
                disabled={messages.length === 0}
                className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                title="Clear chat"
              >
                <FiTrash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Layout */}
        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            onSelectPrompt={handleSelectPrompt}
          />

          <main className="flex-1 flex flex-col overflow-hidden">
            <ChatArea
              messages={displayMessages}
              isLoading={isLoading}
              onSelectPrompt={handleSelectPrompt}
              showSampleData={showSampleData}
            />

            <InputBar
              value={inputValue}
              onChange={setInputValue}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </main>
        </div>

        {/* Agent Status Footer */}
        <div className="flex-shrink-0 border-t border-border bg-background/60 backdrop-blur-[16px] px-4 py-2">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                <span className="text-[11px] text-muted-foreground font-medium">
                  {activeAgentId ? 'Processing...' : 'Ready'}
                </span>
              </div>
              <div className="h-3 w-px bg-border" />
              <div className="flex items-center gap-1.5">
                <FiCpu className="h-3 w-3 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">Architecture Advisor Agent</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <FiActivity className="h-3 w-3 text-muted-foreground" />
              <span className="text-[11px] text-muted-foreground font-mono">{AGENT_ID.slice(0, 8)}...</span>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}

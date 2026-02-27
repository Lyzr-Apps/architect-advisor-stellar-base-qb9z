'use client'

import React from 'react'
import { FiX, FiZap, FiBookOpen, FiTarget, FiChevronDown, FiChevronUp } from 'react-icons/fi'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  onSelectPrompt: (prompt: string) => void
}

const EXAMPLE_PROMPTS = [
  'Support chatbot that answers from docs and creates tickets',
  'Multi-source data analysis agent with Slack notifications',
  'Content generation pipeline with human approval workflow',
  'Customer onboarding assistant with CRM integration',
]

const HOW_TO_USE_STEPS = [
  { step: 1, title: 'Describe your use case', desc: 'Provide details about what you want your agent to do, including data sources and integrations.' },
  { step: 2, title: 'Get architecture recommendation', desc: 'Receive a detailed recommendation with agent configuration, model selection, and tool requirements.' },
  { step: 3, title: 'Build in Lyzr Studio', desc: 'Use the recommendation to set up your agents in Lyzr Agent Studio.' },
]

const TIPS = [
  'Mention your data sources (PDFs, databases, APIs)',
  'Specify required integrations (Slack, Gmail, CRM)',
  'Note if approval workflows are needed',
  'Describe expected output format',
]

export default function Sidebar({ isOpen, onClose, onSelectPrompt }: SidebarProps) {
  const [howToOpen, setHowToOpen] = React.useState(false)

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed md:relative z-40 top-0 left-0 h-full w-80 bg-sidebar-background border-r border-border flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full md:-translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <FiZap className="h-4 w-4 text-foreground" />
            <span className="font-semibold text-sm tracking-tight text-foreground">Quick Start</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Example Prompts</p>
            <div className="space-y-2">
              {EXAMPLE_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => onSelectPrompt(prompt)}
                  className="w-full text-left px-3.5 py-2.5 rounded-[0.875rem] bg-card/80 backdrop-blur-[16px] border border-border/60 text-sm text-foreground leading-relaxed hover:bg-accent hover:border-border transition-all duration-200 shadow-sm"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-5">
            <button
              onClick={() => setHowToOpen(!howToOpen)}
              className="flex items-center justify-between w-full text-left mb-3"
            >
              <div className="flex items-center gap-2">
                <FiBookOpen className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">How to Use</span>
              </div>
              {howToOpen ? (
                <FiChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <FiChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </button>
            {howToOpen && (
              <div className="space-y-3">
                {HOW_TO_USE_STEPS.map((item) => (
                  <div key={item.step} className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                      {item.step}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border pt-5">
            <div className="flex items-center gap-2 mb-3">
              <FiTarget className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Tips for Better Results</span>
            </div>
            <ul className="space-y-2">
              {TIPS.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground/80 leading-relaxed">
                  <span className="text-muted-foreground mt-1.5 flex-shrink-0 w-1 h-1 rounded-full bg-muted-foreground" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-muted-foreground">Architecture Advisor Agent</span>
          </div>
        </div>
      </aside>
    </>
  )
}

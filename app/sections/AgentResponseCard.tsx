'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FiChevronDown, FiChevronUp, FiDatabase, FiTool, FiCpu, FiLayers, FiActivity, FiDollarSign, FiTrendingUp, FiInfo } from 'react-icons/fi'

export interface AgentResult {
  recommendation_type?: string
  architecture_pattern?: string
  pattern_reasoning?: string
  agents_table?: Array<{
    name?: string
    type?: string
    role?: string
    model?: string
    provider?: string
    temperature?: string
    top_p?: string
    model_reasoning?: string
  }>
  kb_recommendation?: {
    needed?: string
    documents_to_upload?: string
    configuration_tips?: string
    kb_vs_instructions?: string
  }
  tools_required?: Array<{
    tool_name?: string
    actions?: string
    configuration_notes?: string
  }>
  reasoning?: {
    architecture_choice?: string
    tradeoffs?: string
    scalability?: string
    cost_considerations?: string
  }
  summary?: string
}

interface AgentResponseCardProps {
  data: AgentResult
}

function patternColor(pattern: string): string {
  const p = (pattern ?? '').toLowerCase()
  if (p.includes('single')) return 'bg-blue-100 text-blue-800 border-blue-200'
  if (p.includes('manager')) return 'bg-purple-100 text-purple-800 border-purple-200'
  if (p.includes('independent')) return 'bg-amber-100 text-amber-800 border-amber-200'
  if (p.includes('hybrid')) return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  return 'bg-secondary text-secondary-foreground border-border'
}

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

export default function AgentResponseCard({ data }: AgentResponseCardProps) {
  const [expandedAgents, setExpandedAgents] = useState<Record<number, boolean>>({})
  const [reasoningOpen, setReasoningOpen] = useState(false)
  const [kbOpen, setKbOpen] = useState(true)

  const toggleAgent = (idx: number) => {
    setExpandedAgents(prev => ({ ...prev, [idx]: !prev[idx] }))
  }

  const agents = Array.isArray(data?.agents_table) ? data.agents_table : []
  const tools = Array.isArray(data?.tools_required) ? data.tools_required : []

  return (
    <div className="space-y-4 w-full">
      {/* Architecture Pattern + Summary */}
      <div className="flex flex-wrap items-center gap-2 mb-1">
        {data?.architecture_pattern && (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${patternColor(data.architecture_pattern)}`}>
            <FiLayers className="h-3 w-3" />
            {data.architecture_pattern}
          </span>
        )}
        {data?.recommendation_type && (
          <Badge variant="outline" className="text-xs capitalize">
            {data.recommendation_type.replace(/_/g, ' ')}
          </Badge>
        )}
      </div>

      {data?.summary && (
        <div className="text-sm text-foreground leading-relaxed">
          {renderMarkdown(data.summary)}
        </div>
      )}

      {data?.pattern_reasoning && (
        <div className="bg-secondary/50 rounded-[0.875rem] p-3.5 border border-border/50">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5">Pattern Reasoning</p>
          <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(data.pattern_reasoning)}</div>
        </div>
      )}

      {/* Agents Table */}
      {agents.length > 0 && (
        <Card className="bg-card/80 backdrop-blur-[16px] border-border/60 shadow-sm overflow-hidden">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FiCpu className="h-4 w-4 text-muted-foreground" />
              Agents Configuration ({agents.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs font-medium">Name</TableHead>
                    <TableHead className="text-xs font-medium">Type</TableHead>
                    <TableHead className="text-xs font-medium">Model</TableHead>
                    <TableHead className="text-xs font-medium">Provider</TableHead>
                    <TableHead className="text-xs font-medium text-center">Temp</TableHead>
                    <TableHead className="text-xs font-medium text-center">Top-p</TableHead>
                    <TableHead className="text-xs font-medium w-8"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {agents.map((agent, idx) => (
                    <React.Fragment key={idx}>
                      <TableRow className="group">
                        <TableCell className="font-medium text-sm">{agent?.name ?? '-'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{agent?.type ?? '-'}</TableCell>
                        <TableCell className="text-sm"><code className="bg-muted px-1.5 py-0.5 rounded text-xs">{agent?.model ?? '-'}</code></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{agent?.provider ?? '-'}</TableCell>
                        <TableCell className="text-sm text-center">{agent?.temperature ?? '-'}</TableCell>
                        <TableCell className="text-sm text-center">{agent?.top_p ?? '-'}</TableCell>
                        <TableCell>
                          {agent?.model_reasoning && (
                            <button onClick={() => toggleAgent(idx)} className="p-1 rounded hover:bg-accent transition-colors text-muted-foreground">
                              {expandedAgents[idx] ? <FiChevronUp className="h-3.5 w-3.5" /> : <FiChevronDown className="h-3.5 w-3.5" />}
                            </button>
                          )}
                        </TableCell>
                      </TableRow>
                      {expandedAgents[idx] && agent?.model_reasoning && (
                        <TableRow className="hover:bg-transparent">
                          <TableCell colSpan={7} className="pt-0 pb-3">
                            <div className="bg-muted/50 rounded-lg p-3 ml-2 border-l-2 border-primary/30">
                              <p className="text-xs font-medium text-muted-foreground mb-1">Model Reasoning</p>
                              <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(agent.model_reasoning)}</div>
                              {agent?.role && (
                                <div className="mt-2">
                                  <p className="text-xs font-medium text-muted-foreground mb-0.5">Role</p>
                                  <p className="text-sm text-foreground">{agent.role}</p>
                                </div>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Knowledge Base Recommendation */}
      {data?.kb_recommendation && (
        <Card className="bg-card/80 backdrop-blur-[16px] border-border/60 shadow-sm">
          <CardHeader className="pb-2 pt-4 px-4">
            <button onClick={() => setKbOpen(!kbOpen)} className="flex items-center justify-between w-full">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FiDatabase className="h-4 w-4 text-muted-foreground" />
                Knowledge Base
                {data.kb_recommendation?.needed && (
                  <Badge variant={data.kb_recommendation.needed.toLowerCase().includes('yes') ? 'default' : 'secondary'} className="text-[10px] ml-1">
                    {data.kb_recommendation.needed.toLowerCase().includes('yes') ? 'Recommended' : 'Not Required'}
                  </Badge>
                )}
              </CardTitle>
              {kbOpen ? <FiChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <FiChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
            </button>
          </CardHeader>
          {kbOpen && (
            <CardContent className="px-4 pb-4 space-y-3">
              {data.kb_recommendation?.documents_to_upload && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Documents to Upload</p>
                  <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(data.kb_recommendation.documents_to_upload)}</div>
                </div>
              )}
              {data.kb_recommendation?.configuration_tips && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Configuration Tips</p>
                  <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(data.kb_recommendation.configuration_tips)}</div>
                </div>
              )}
              {data.kb_recommendation?.kb_vs_instructions && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">KB vs Instructions</p>
                  <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(data.kb_recommendation.kb_vs_instructions)}</div>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}

      {/* Tools Required */}
      {tools.length > 0 && (
        <Card className="bg-card/80 backdrop-blur-[16px] border-border/60 shadow-sm">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FiTool className="h-4 w-4 text-muted-foreground" />
              Tools Required ({tools.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="grid grid-cols-1 gap-2">
              {tools.map((tool, idx) => (
                <div key={idx} className="bg-secondary/40 rounded-lg p-3 border border-border/40">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-medium text-sm text-foreground">{tool?.tool_name ?? 'Unknown Tool'}</span>
                  </div>
                  {tool?.actions && (
                    <div className="mb-1">
                      <span className="text-xs text-muted-foreground font-medium">Actions: </span>
                      <span className="text-sm text-foreground">{tool.actions}</span>
                    </div>
                  )}
                  {tool?.configuration_notes && (
                    <div>
                      <span className="text-xs text-muted-foreground font-medium">Config: </span>
                      <span className="text-sm text-foreground/80">{tool.configuration_notes}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Architecture Reasoning */}
      {data?.reasoning && (
        <Card className="bg-card/80 backdrop-blur-[16px] border-border/60 shadow-sm">
          <CardHeader className="pb-2 pt-4 px-4">
            <button onClick={() => setReasoningOpen(!reasoningOpen)} className="flex items-center justify-between w-full">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FiActivity className="h-4 w-4 text-muted-foreground" />
                Architecture Reasoning
              </CardTitle>
              {reasoningOpen ? <FiChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <FiChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
            </button>
          </CardHeader>
          {reasoningOpen && (
            <CardContent className="px-4 pb-4 space-y-3">
              {data.reasoning?.architecture_choice && (
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <FiInfo className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Architecture Choice</p>
                  </div>
                  <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(data.reasoning.architecture_choice)}</div>
                </div>
              )}
              {data.reasoning?.tradeoffs && (
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <FiActivity className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Tradeoffs</p>
                  </div>
                  <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(data.reasoning.tradeoffs)}</div>
                </div>
              )}
              {data.reasoning?.scalability && (
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <FiTrendingUp className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Scalability</p>
                  </div>
                  <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(data.reasoning.scalability)}</div>
                </div>
              )}
              {data.reasoning?.cost_considerations && (
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <FiDollarSign className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cost Considerations</p>
                  </div>
                  <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(data.reasoning.cost_considerations)}</div>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}
    </div>
  )
}

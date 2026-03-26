"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { GripVertical, MoreHorizontal, Mail, Calendar, FileText, Trash2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PageHeader } from "@/components/page-header"
import { candidatesApi, jobsApi } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

type Stage = "applied" | "shortlisted" | "assessment" | "interview" | "offer" | "hired" | "rejected"

interface PipelineCandidate {
  id: string
  name: string
  email: string
  role: string
  skillMatch: number
  assessmentScore?: number
  stage: Stage
}

const stageConfig: Record<Stage, { label: string; color: string; bgColor: string }> = {
  applied: { label: "Applied", color: "bg-slate-500", bgColor: "bg-slate-500/10" },
  shortlisted: { label: "Shortlisted", color: "bg-blue-500", bgColor: "bg-blue-500/10" },
  assessment: { label: "Assessment", color: "bg-amber-500", bgColor: "bg-amber-500/10" },
  interview: { label: "Interview", color: "bg-purple-500", bgColor: "bg-purple-500/10" },
  offer: { label: "Offer", color: "bg-emerald-500", bgColor: "bg-emerald-500/10" },
  hired: { label: "Hired", color: "bg-emerald-600", bgColor: "bg-emerald-600/10" },
  rejected: { label: "Rejected", color: "bg-red-500", bgColor: "bg-red-500/10" },
}

const pipelineStages: Stage[] = ["applied", "shortlisted", "assessment", "interview", "offer", "hired"]

const stageMap: Record<string, Stage> = {
  APPLIED: "applied",
  SCREENING: "applied",
  SHORTLISTED: "shortlisted",
  ASSESSMENT_SENT: "assessment",
  ASSESSMENT_DONE: "assessment",
  INTERVIEW: "interview",
  OFFER: "offer",
  HIRED: "hired",
  REJECTED: "rejected",
}

const stageToApi: Record<Stage, string> = {
  applied: "APPLIED",
  shortlisted: "SHORTLISTED",
  assessment: "ASSESSMENT_SENT",
  interview: "INTERVIEW",
  offer: "OFFER",
  hired: "HIRED",
  rejected: "REJECTED",
}

export default function PipelinePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [filter, setFilter] = useState("all")
  const [jobs, setJobs] = useState<any[]>([])
  const [candidatesByStage, setCandidatesByStage] = useState<Record<Stage, PipelineCandidate[]>>({
    applied: [],
    shortlisted: [],
    assessment: [],
    interview: [],
    offer: [],
    hired: [],
    rejected: [],
  })

  useEffect(() => {
    jobsApi.list({ status: "ACTIVE" }).then((res) => setJobs(res.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    const params: Record<string, string> = {}
    if (filter !== "all") params.jobId = filter
    candidatesApi.list(params).then((res) => {
      const grouped: Record<Stage, PipelineCandidate[]> = {
        applied: [], shortlisted: [], assessment: [], interview: [], offer: [], hired: [], rejected: [],
      }
      ;(res.data || []).forEach((c: any) => {
        const stage = stageMap[c.stage] || "applied"
        grouped[stage].push({
          id: c.id,
          name: c.name,
          email: c.email,
          role: c.job?.title || "",
          skillMatch: c.skillMatch || 0,
          assessmentScore: c.assessments?.[0]?.score ?? undefined,
          stage,
        })
      })
      setCandidatesByStage(grouped)
    }).catch(() => {})
  }, [filter])

  const [draggedCandidate, setDraggedCandidate] = useState<PipelineCandidate | null>(null)
  const [dragOverStage, setDragOverStage] = useState<Stage | null>(null)

  const handleDragStart = (e: React.DragEvent, candidate: PipelineCandidate) => {
    setDraggedCandidate(candidate)
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", candidate.id)
  }

  const handleDragOver = (e: React.DragEvent, stage: Stage) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    if (dragOverStage !== stage) {
      setDragOverStage(stage)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if leaving the column entirely
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const x = e.clientX
    const y = e.clientY
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setDragOverStage(null)
    }
  }

  const handleDrop = (e: React.DragEvent, targetStage: Stage) => {
    e.preventDefault()
    if (!draggedCandidate) return

    const sourceStage = draggedCandidate.stage

    if (sourceStage !== targetStage) {
      setCandidatesByStage((prev) => {
        const newState = { ...prev }
        newState[sourceStage] = prev[sourceStage].filter((c) => c.id !== draggedCandidate.id)
        const updatedCandidate = { ...draggedCandidate, stage: targetStage }
        newState[targetStage] = [...prev[targetStage], updatedCandidate]
        return newState
      })
      candidatesApi.updateStage(draggedCandidate.id, stageToApi[targetStage]).catch(() => {
        setCandidatesByStage((prev) => {
          const newState = { ...prev }
          newState[targetStage] = prev[targetStage].filter((c) => c.id !== draggedCandidate.id)
          newState[sourceStage] = [...prev[sourceStage], draggedCandidate]
          return newState
        })
        toast({ title: "Failed to update stage", variant: "destructive" })
      })
      toast({
        title: "Candidate moved",
        description: `${draggedCandidate.name} moved to ${stageConfig[targetStage].label}`,
      })
    }

    setDraggedCandidate(null)
    setDragOverStage(null)
  }

  const handleDragEnd = () => {
    setDraggedCandidate(null)
    setDragOverStage(null)
  }

  const handleSendEmail = (candidate: PipelineCandidate) => {
    router.push(`/send-links?candidateId=${candidate.id}&type=email`)
  }

  const handleScheduleInterview = (candidate: PipelineCandidate) => {
    router.push(`/send-links?candidateId=${candidate.id}&type=interview`)
  }

  const handleSendAssessment = (candidate: PipelineCandidate) => {
    router.push(`/send-links?candidateId=${candidate.id}&type=assessment`)
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Pipeline"
        description="Drag and drop candidates between stages"
        actions={
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Jobs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jobs</SelectItem>
              {jobs.map((job: any) => (
                <SelectItem key={job.id} value={job.id}>
                  {job.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6">
        {pipelineStages.map((stage, stageIndex) => {
          const config = stageConfig[stage]
          const stageCandidates = candidatesByStage[stage]

          return (
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: stageIndex * 0.05 }}
              className={cn(
                "flex-shrink-0 w-72 rounded-2xl transition-all duration-200",
                dragOverStage === stage && "ring-2 ring-primary ring-offset-2 ring-offset-background scale-[1.02]",
              )}
              onDragOver={(e) => handleDragOver(e, stage)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, stage)}
            >
              {/* Column Header */}
              <div className={cn("flex items-center justify-between p-3 mb-3 rounded-xl", config.bgColor)}>
                <div className="flex items-center gap-2">
                  <div className={cn("w-2.5 h-2.5 rounded-full", config.color)} />
                  <h3 className="font-medium text-foreground">{config.label}</h3>
                  <span className="flex items-center justify-center h-5 px-2 text-xs font-medium rounded-full bg-background/80 text-muted-foreground">
                    {stageCandidates.length}
                  </span>
                </div>
              </div>

              {/* Cards Container */}
              <div className="space-y-3 min-h-[400px] p-1">
                <AnimatePresence mode="popLayout">
                  {stageCandidates.map((candidate) => (
                    <motion.div
                      key={candidate.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={{ scale: 1.02 }}
                      draggable
                      onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, candidate)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        "cursor-grab active:cursor-grabbing select-none",
                        draggedCandidate?.id === candidate.id && "opacity-50 scale-95",
                      )}
                    >
                      <Card className="group border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-200">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="text-muted-foreground/50 group-hover:text-muted-foreground transition-colors mt-1">
                              <GripVertical suppressHydrationWarning className="h-4 w-4" />
                            </div>
                            <Avatar className="h-9 w-9 shrink-0">
                              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                                {candidate.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <div
                                  className="cursor-pointer"
                                  onClick={() => router.push(`/candidates/${candidate.id}`)}
                                >
                                  <p className="font-medium text-foreground truncate text-sm hover:text-primary transition-colors">
                                    {candidate.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">{candidate.role}</p>
                                </div>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <MoreHorizontal suppressHydrationWarning className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleSendEmail(candidate)}>
                                      <Mail suppressHydrationWarning className="mr-2 h-4 w-4" />
                                      Send Email
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleScheduleInterview(candidate)}>
                                      <Calendar suppressHydrationWarning className="mr-2 h-4 w-4" />
                                      Schedule Interview
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleSendAssessment(candidate)}>
                                      <FileText suppressHydrationWarning className="mr-2 h-4 w-4" />
                                      Send Assessment
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className="text-destructive">
                                      <Trash2 suppressHydrationWarning className="mr-2 h-4 w-4" />
                                      Remove
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                              <div className="flex items-center gap-2 mt-2">
                                <div className="flex-1">
                                  <Progress value={candidate.skillMatch} className="h-1.5" />
                                </div>
                                <span className="text-xs font-medium text-muted-foreground">
                                  {candidate.skillMatch}%
                                </span>
                              </div>
                              {candidate.assessmentScore && (
                                <div className="flex items-center gap-1.5 mt-1.5">
                                  <span className="text-xs text-muted-foreground">Score:</span>
                                  <span className="text-xs font-medium text-primary">{candidate.assessmentScore}%</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {stageCandidates.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={cn(
                      "flex items-center justify-center h-32 rounded-xl border-2 border-dashed transition-colors",
                      dragOverStage === stage ? "border-primary bg-primary/5" : "border-border",
                    )}
                  >
                    <p className="text-sm text-muted-foreground">Drop candidates here</p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

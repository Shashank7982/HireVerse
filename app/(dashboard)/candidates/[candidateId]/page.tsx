"use client"

import React, { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  MessageSquare,
  FileCheck,
  User,
  ArrowUpRight,
  Send,
  Briefcase,
  Sparkles,
  CheckCircle,
  XCircle,
  GraduationCap,
  Linkedin,
  FileText,
  Clock,
  Download,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { StageBadge } from "@/components/stage-badge"
import { SkillBadge } from "@/components/skill-badge"
import { candidatesApi, assessmentsApi } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

const stages = ["APPLIED", "SCREENING", "SHORTLISTED", "ASSESSMENT_SENT", "ASSESSMENT_DONE", "INTERVIEW", "OFFER", "HIRED", "REJECTED"]
const stageLabels: Record<string, string> = {
  APPLIED: "Applied", SCREENING: "Screening", SHORTLISTED: "Shortlisted",
  ASSESSMENT_SENT: "Assessment Sent", ASSESSMENT_DONE: "Assessment Done",
  INTERVIEW: "Interview", OFFER: "Offer", HIRED: "Hired", REJECTED: "Rejected",
}

export default function CandidateDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [candidate, setCandidate] = useState<any>(null)
  const [candidateAssessments, setCandidateAssessments] = useState<any[]>([])
  const [timelineEvents, setTimelineEvents] = useState<any[]>([])
  const [currentStage, setCurrentStage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [noteText, setNoteText] = useState("")
  const [isSavingNote, setIsSavingNote] = useState(false)
  const noteRef = React.useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = params.candidateId as string
    Promise.all([
      candidatesApi.get(id),
      candidatesApi.getTimeline(id),
    ])
      .then(([cRes, tRes]) => {
        setCandidate(cRes.data)
        setCurrentStage(cRes.data?.stage || "")
        setCandidateAssessments(cRes.data?.assessments || [])
        setTimelineEvents(tRes.data || [])
      })
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [params.candidateId])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!candidate) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-muted-foreground mb-4">Candidate not found</p>
        <Button variant="outline" onClick={() => router.push("/candidates")}>
          <ArrowLeft suppressHydrationWarning className="mr-2 h-4 w-4" />
          Back to Candidates
        </Button>
      </div>
    )
  }

  const job = candidate.job || null
  const latestAiInterview = (candidate.interviews || []).find((i: any) => i?.aiSession)
  const aiSession = latestAiInterview?.aiSession || null

  const handleStageChange = async (newStage: string) => {
    setCurrentStage(newStage)
    try {
      await candidatesApi.updateStage(candidate.id, newStage)
      toast({ title: "Stage updated", description: `${candidate.name} moved to ${newStage} stage` })
    } catch {
      toast({ title: "Failed to update stage", variant: "destructive" })
    }
  }

  const handleSaveNote = async () => {
    if (!noteText.trim()) return
    setIsSavingNote(true)
    try {
      await candidatesApi.addNote(candidate.id, noteText)
      setNoteText("")
      toast({ title: "Note saved" })
      const tRes = await candidatesApi.getTimeline(candidate.id)
      setTimelineEvents(tRes.data || [])
    } catch {
      toast({ title: "Failed to save note", variant: "destructive" })
    } finally {
      setIsSavingNote(false)
    }
  }

  const handleScheduleAssessment = async () => {
    try {
      await assessmentsApi.send({ candidateId: candidate.id, questionCount: 25, duration: 60, expiresInHours: 48 })
      toast({ title: "Assessment sent", description: "An assessment invitation has been sent to the candidate" })
    } catch (err: any) {
      toast({ title: "Failed to send assessment", description: err.message, variant: "destructive" })
    }
  }

  return (
    <div className="space-y-8">
      {/* Back button */}
      <Link
        href="/candidates"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft suppressHydrationWarning className="h-4 w-4" />
        Back to Candidates
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-primary/10 text-primary text-xl">
              {candidate.name
                .split(" ")
                .map((n: string) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-foreground">{candidate.name}</h1>
              <StageBadge stage={currentStage || candidate.stage} />
            </div>
            <p className="text-muted-foreground">{candidate.job?.title || ""}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(candidate.matchingSkills || []).slice(0, 4).map((skill: string) => (
                <SkillBadge key={skill} skill={skill} />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleScheduleAssessment}>
            <Send suppressHydrationWarning className="mr-2 h-4 w-4" />
            Schedule Assessment
          </Button>
          <Button variant="outline" size="sm" onClick={() => noteRef.current?.scrollIntoView({ behavior: "smooth" })}>
            <MessageSquare suppressHydrationWarning className="mr-2 h-4 w-4" />
            Add Note
          </Button>
          <Select value={currentStage || candidate.stage} onValueChange={handleStageChange}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Move Stage" />
            </SelectTrigger>
            <SelectContent>
              {stages.map((stage) => (
                <SelectItem key={stage} value={stage}>
                  {stageLabels[stage] || stage}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Tabs Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="resume">Resume</TabsTrigger>
          <TabsTrigger value="assessment">Assessment</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* AI Summary Card */}
              {candidate.aiSummary && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <Card className="relative overflow-hidden border-border/50">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-purple-500/5 to-pink-500/5" />
                    <CardHeader className="relative">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                          <Sparkles suppressHydrationWarning className="h-4 w-4 text-white" />
                        </div>
                        AI-Powered Summary
                        <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary border-0 text-xs">
                          Auto-generated
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                      <p className="text-muted-foreground leading-relaxed">{candidate.aiSummary}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Skills Match Card */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Skills Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Matching Skills */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle suppressHydrationWarning className="h-5 w-5 text-emerald-500" />
                          <span className="font-medium text-foreground">Matching Skills</span>
                          <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 border-0">
                            {candidate.matchingSkills?.length || 0}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {candidate.matchingSkills?.map((skill: string) => (
                            <Badge 
                              key={skill} 
                              variant="secondary" 
                              className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                            >
                              <CheckCircle suppressHydrationWarning className="h-3 w-3 mr-1" />
                              {skill}
                            </Badge>
                          ))}
                          {(!candidate.matchingSkills || candidate.matchingSkills.length === 0) && (
                            <p className="text-sm text-muted-foreground">No matching skills detected</p>
                          )}
                        </div>
                      </div>

                      {/* Missing Skills */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <XCircle suppressHydrationWarning className="h-5 w-5 text-amber-500" />
                          <span className="font-medium text-foreground">Skills to Develop</span>
                          <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 border-0">
                            {candidate.missingSkills?.length || 0}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {candidate.missingSkills?.map((skill: string) => (
                            <Badge 
                              key={skill} 
                              variant="secondary" 
                              className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                            >
                              {skill}
                            </Badge>
                          ))}
                          {(!candidate.missingSkills || candidate.missingSkills.length === 0) && (
                            <p className="text-sm text-muted-foreground">All required skills present</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Profile Summary */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Profile Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Briefcase suppressHydrationWarning className="h-4 w-4" />
                        <span>{candidate.experience?.[0]?.title || candidate.experienceLevel || ""}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin suppressHydrationWarning className="h-4 w-4" />
                        <span>{candidate.location}</span>
                      </div>
                      {candidate.education?.length > 0 && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <GraduationCap suppressHydrationWarning className="h-4 w-4" />
                          <span>{candidate.education[0]?.degree} {candidate.education[0]?.institution ? `at ${candidate.education[0].institution}` : ""}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar suppressHydrationWarning className="h-4 w-4" />
                        <span>Applied {new Date(candidate.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    {candidate.linkedIn && (
                      <a 
                        href={`https://${candidate.linkedIn}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                      >
                        <Linkedin suppressHydrationWarning className="h-4 w-4" />
                        View LinkedIn Profile
                      </a>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Notes */}
              <motion.div ref={noteRef} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder="Add a note about this candidate..."
                      className="min-h-[100px] mb-3"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                    />
                    <Button size="sm" onClick={handleSaveNote} disabled={isSavingNote}>
                      <MessageSquare suppressHydrationWarning className="mr-2 h-4 w-4" />
                      {isSavingNote ? "Saving..." : "Save Note"}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Snapshot */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Snapshot</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Skill Match</span>
                        <span className="font-semibold text-foreground">{candidate.skillMatch ?? 0}%</span>
                      </div>
                      <Progress value={candidate.skillMatch ?? 0} className="h-2" />
                    </div>
                    {candidate.assessments?.length > 0 && candidate.assessments[0]?.score !== null && (
                      <div>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Assessment Score</span>
                          <span className="font-semibold text-primary">{candidate.assessments[0]?.score}%</span>
                        </div>
                        <Progress value={candidate.assessments[0]?.score ?? 0} className="h-2" />
                      </div>
                    )}
                    {aiSession?.finalScore != null && (
                      <div>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">AI Interview Score</span>
                          <span className="font-semibold text-indigo-400">{Number(aiSession.finalScore).toFixed(1)}/100</span>
                        </div>
                        <Progress value={Number(aiSession.finalScore)} className="h-2" />
                      </div>
                    )}
                    {aiSession?.attentionScore != null && (
                      <div>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Eye Detection Score</span>
                          <span className="font-semibold text-cyan-400">{Number(aiSession.attentionScore).toFixed(1)}/100</span>
                        </div>
                        <Progress value={Number(aiSession.attentionScore)} className="h-2" />
                      </div>
                    )}
                    {aiSession?.passRate != null && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Answer Accuracy</span>
                        <span className="font-semibold text-foreground">{Number(aiSession.passRate).toFixed(1)}%</span>
                      </div>
                    )}
                    {aiSession?.questionsAnswered != null && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Questions Answered</span>
                        <span className="font-semibold text-foreground">
                          {aiSession.questionsAnswered}
                          {aiSession.questionsPassed != null ? ` (${aiSession.questionsPassed} high-score)` : ''}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Current Stage</p>
                      <Select value={currentStage || candidate.stage} onValueChange={handleStageChange}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {stages.map((stage) => (
                            <SelectItem key={stage} value={stage}>
                              {stageLabels[stage] || stage}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Contact */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Contact</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <Mail suppressHydrationWarning className="h-4 w-4 text-muted-foreground" />
                      <a href={`mailto:${candidate.email}`} className="text-primary hover:underline">
                        {candidate.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Phone suppressHydrationWarning className="h-4 w-4 text-muted-foreground" />
                      <span>{candidate.phone}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <MapPin suppressHydrationWarning className="h-4 w-4 text-muted-foreground" />
                      <span>{candidate.location}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Applied Job */}
              {job && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                  <Card className="border-border/50">
                    <CardHeader>
                      <CardTitle className="text-lg">Applied For</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Link href={`/jobs/${job.id}`} className="block group">
                        <div className="p-4 rounded-xl bg-muted/50 group-hover:bg-muted transition-colors">
                          <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {job.title}
                          </p>
                          <p className="text-sm text-muted-foreground">{job.department}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <StageBadge status={job.status} animate={false} />
                          </div>
                        </div>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* All Skills */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">All Skills</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {[...(candidate.matchingSkills || []), ...(candidate.missingSkills || [])].map((skill: string) => (
                        <SkillBadge key={skill} skill={skill} />
                      ))}
                      {(candidate.job?.skills || []).filter((s: string) => !(candidate.matchingSkills || []).includes(s) && !(candidate.missingSkills || []).includes(s)).map((skill: string) => (
                        <SkillBadge key={skill} skill={skill} />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </TabsContent>

        {/* Resume Tab */}
        <TabsContent value="resume" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText suppressHydrationWarning className="h-5 w-5" />
                    Resume
                  </CardTitle>
                  {candidate.resumeUrl && (
                    <Button variant="outline" size="sm" onClick={() => window.open(candidate.resumeUrl, "_blank")}>
                      <Download suppressHydrationWarning className="mr-2 h-4 w-4" />
                      Download PDF
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {candidate.resumeUrl ? (
                  <div className="bg-muted/50 rounded-xl p-8 min-h-[600px] flex flex-col items-center justify-center text-center">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <FileText suppressHydrationWarning className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">Resume Available</h3>
                    <p className="text-sm text-muted-foreground max-w-md mb-4">
                      {candidate.name}&apos;s resume has been uploaded and is available for download.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => window.open(candidate.resumeUrl, "_blank")}>
                        <Download suppressHydrationWarning className="mr-2 h-4 w-4" />
                        Download Original
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-muted/50 rounded-xl p-8 min-h-[400px] flex flex-col items-center justify-center text-center">
                    <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <FileText suppressHydrationWarning className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">No Resume Uploaded</h3>
                    <p className="text-sm text-muted-foreground max-w-md">
                      {candidate.name} has not uploaded a resume yet. The resume will appear here once uploaded through the application form.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Assessment Tab */}
        <TabsContent value="assessment" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              {/* Assessment Results */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Assessment Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {candidateAssessments.length > 0 ? (
                      <div className="space-y-4">
                        {candidateAssessments.map((assessment) => (
                          <div key={assessment.id} className="p-4 rounded-xl border border-border/50 bg-muted/30">
                            <div className="flex items-center justify-between mb-4">
                              <div>
                                <p className="font-medium text-foreground">{candidate.job?.title || "Assessment"}</p>
                                <p className="text-sm text-muted-foreground">
                                  {new Date(assessment.scheduledAt).toLocaleDateString("en-US", {
                                    month: "long",
                                    day: "numeric",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                              </div>
                              <StageBadge status={assessment.status} />
                            </div>
                            {assessment.score && (
                              <div className="grid grid-cols-3 gap-4">
                                <div className="text-center p-3 rounded-lg bg-background">
                                  <p className="text-2xl font-semibold text-primary">{assessment.score}%</p>
                                  <p className="text-xs text-muted-foreground">Overall Score</p>
                                </div>
                                <div className="text-center p-3 rounded-lg bg-background">
                                  <p className="text-2xl font-semibold text-foreground">{assessment.duration}</p>
                                  <p className="text-xs text-muted-foreground">Minutes Taken</p>
                                </div>
                                <div className="text-center p-3 rounded-lg bg-background">
                                  <p className="text-2xl font-semibold text-emerald-600">{assessment.responses?.length || assessment.questionCount || "-"}</p>
                                  <p className="text-xs text-muted-foreground">Questions</p>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12">
                        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                          <FileCheck suppressHydrationWarning className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium mb-2">No Assessments Yet</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Schedule an assessment to evaluate this candidate
                        </p>
                        <Button onClick={handleScheduleAssessment}>
                          <Send suppressHydrationWarning className="mr-2 h-4 w-4" />
                          Schedule Assessment
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Topic Breakdown (Mock) */}
              {candidateAssessments.length > 0 && candidateAssessments[0]?.responses?.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <Card className="border-border/50">
                    <CardHeader>
                      <CardTitle className="text-lg">Response Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {(() => {
                        const responses = candidateAssessments[0].responses || []
                        const total = responses.length
                        const correct = responses.filter((r: any) => r.isCorrect).length
                        const incorrect = total - correct
                        const avgTime = total > 0 ? Math.round(responses.reduce((sum: number, r: any) => sum + (r.timeTaken || 0), 0) / total) : 0
                        return (
                          <>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">Correct Answers</span>
                                <span className="text-muted-foreground">{correct}/{total}</span>
                              </div>
                              <Progress value={total > 0 ? (correct / total) * 100 : 0} className="h-2" />
                            </div>
                            <div className="grid grid-cols-2 gap-4 pt-2">
                              <div className="text-center p-3 rounded-lg bg-emerald-500/10">
                                <p className="text-lg font-semibold text-emerald-600">{correct}</p>
                                <p className="text-xs text-muted-foreground">Correct</p>
                              </div>
                              <div className="text-center p-3 rounded-lg bg-red-500/10">
                                <p className="text-lg font-semibold text-red-600">{incorrect}</p>
                                <p className="text-xs text-muted-foreground">Incorrect</p>
                              </div>
                            </div>
                            {avgTime > 0 && (
                              <div className="text-center p-3 rounded-lg bg-muted/50">
                                <p className="text-lg font-semibold text-foreground">{avgTime}s</p>
                                <p className="text-xs text-muted-foreground">Avg. time per question</p>
                              </div>
                            )}
                          </>
                        )
                      })()}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </div>

            {/* Assessment Sidebar */}
            <div className="space-y-6">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button className="w-full" variant="outline" onClick={handleScheduleAssessment}>
                      <Send suppressHydrationWarning className="mr-2 h-4 w-4" />
                      Send New Assessment
                    </Button>
                    <Button className="w-full" variant="outline" onClick={() => toast({ title: "Not available", description: "Assessment deadline extension is not yet supported" })}>
                      <Clock suppressHydrationWarning className="mr-2 h-4 w-4" />
                      Extend Deadline
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Activity Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                {timelineEvents.length > 0 ? (
                  <div className="relative space-y-6">
                    <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
                    {timelineEvents.map((event, index) => {
                      const action = event.action || ""
                      const details = typeof event.details === "object" ? event.details : {}
                      const description = details?.reason || details?.to
                        ? `${details.from ? `${details.from} → ` : ""}${details.to || ""}${details.reason ? ` — ${details.reason}` : ""}`
                        : action.replace(/_/g, " ")
                      return (
                        <motion.div
                          key={event.id || index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="relative flex gap-4 pl-10"
                        >
                          <div className="absolute left-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 border-4 border-background">
                            {action.includes("stage") && <ArrowUpRight suppressHydrationWarning className="h-3.5 w-3.5 text-primary" />}
                            {action.includes("note") && <MessageSquare suppressHydrationWarning className="h-3.5 w-3.5 text-primary" />}
                            {action.includes("assessment") && <FileCheck suppressHydrationWarning className="h-3.5 w-3.5 text-primary" />}
                            {action.includes("interview") && <Calendar suppressHydrationWarning className="h-3.5 w-3.5 text-primary" />}
                            {action.includes("applied") && <User suppressHydrationWarning className="h-3.5 w-3.5 text-primary" />}
                            {!action.includes("stage") && !action.includes("note") && !action.includes("assessment") && !action.includes("interview") && !action.includes("applied") && (
                              <User suppressHydrationWarning className="h-3.5 w-3.5 text-primary" />
                            )}
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-foreground capitalize">{action.replace(/_/g, " ")}</p>
                              {event.user?.name && (
                                <span className="text-xs text-muted-foreground">by {event.user.name}</span>
                              )}
                            </div>
                            {description !== action.replace(/_/g, " ") && (
                              <p className="text-sm text-muted-foreground">{description}</p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(event.createdAt).toLocaleDateString("en-US", {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <Clock suppressHydrationWarning className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">No Activity Yet</h3>
                    <p className="text-sm text-muted-foreground">Activity events will appear here as the candidate progresses</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

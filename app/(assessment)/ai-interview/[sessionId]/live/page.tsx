'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Mic, MicOff, Phone, Clock, Camera } from 'lucide-react'

interface SessionInfo {
  sessionId: string
  candidateName: string
  candidateEmail: string
  interviewId: string
  position: string
  firstQuestion: string | null
  introduction: string
  totalQuestions: number
  timeLimitMinutes: number
  isResumed: boolean
}

type InterviewStatus = 'initializing' | 'ready' | 'recording' | 'processing' | 'ai_speaking' | 'completed' | 'error'

export default function AIInterviewLivePage({ params }: { params: Promise<{ sessionId: string }> }) {
  const unwrappedParams = React.use(params)
  const router = useRouter()
  const sessionId = unwrappedParams.sessionId

  // Session metadata
  const [session, setSession] = useState<SessionInfo | null>(null)

  // Interview state
  const [status, setStatus] = useState<InterviewStatus>('initializing')
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null)
  const [questionNumber, setQuestionNumber] = useState(1)
  const [totalQuestions, setTotalQuestions] = useState(5)
  const [lastTranscript, setLastTranscript] = useState<string | null>(null)
  const [alexMessage, setAlexMessage] = useState<string | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [cameraReady, setCameraReady] = useState(false)
  const [hasAskedInitialQuestion, setHasAskedInitialQuestion] = useState(false)

  const SILENCE_GAP_MS = 15000
  const SILENCE_THRESHOLD_RMS = 0.015
  const recordingRulesText = 'You can take as much time as you need. Recording stops when you press the mute button, or after fifteen seconds of silence.'

  // Timer
  const [remainingSeconds, setRemainingSeconds] = useState(30 * 60)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const silenceMonitorRef = useRef<NodeJS.Timeout | null>(null)
  const monitorAudioContextRef = useRef<AudioContext | null>(null)
  const lastVoiceAtRef = useRef<number>(0)
  const hasDetectedVoiceRef = useRef(false)
  const pySessionIdRef = useRef<string | null>(null)
  const eyeIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Load session from sessionStorage
  useEffect(() => {
    const raw = sessionStorage.getItem('ai_interview_session')
    if (!raw) {
      setStatus('error')
      return
    }
    const s: SessionInfo = JSON.parse(raw)
    setSession(s)
    pySessionIdRef.current = s.sessionId
    if (s.isResumed) {
      setAlexMessage('Welcome back! Resuming your interview...')
    } else {
      setAlexMessage(s.introduction || null)
    }
    setCurrentQuestion(s.firstQuestion || null)
    setTotalQuestions(s.totalQuestions || 5)
    setRemainingSeconds((s.timeLimitMinutes || 30) * 60)
    initCamera()
  }, [])

  const initCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setCameraReady(true)
      setStatus('ready')
      startTimer()
      startEyeDetection()
    } catch (e) {
      setStatus('error')
    }
  }

  useEffect(() => {
    if (!cameraReady || !session || hasAskedInitialQuestion) return
    if (!currentQuestion) return

    const resumeIntro = session.isResumed
      ? `Welcome back! Resuming your interview. ${recordingRulesText}`
      : ''
    const freshIntro = [session.introduction?.trim() || '', recordingRulesText]
      .filter(Boolean)
      .join(' ')
    const introToSpeak = session.isResumed ? resumeIntro : freshIntro

    if (introToSpeak.trim()) {
      setAlexMessage(introToSpeak)
      setStatus('ai_speaking')
      speakText(introToSpeak, () => {
        setHasAskedInitialQuestion(true)
        askQuestionAndListen(currentQuestion)
      })
      return
    }

    setHasAskedInitialQuestion(true)
    askQuestionAndListen(currentQuestion)
  }, [cameraReady, session, currentQuestion, hasAskedInitialQuestion])

  // ==================== TIMER ====================
  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setRemainingSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          handleTimerExpired()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }, [])

  const handleTimerExpired = async () => {
    setStatus('completed')
    if (pySessionIdRef.current) {
      await fetch('/api/ai-interview/interview/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: pySessionIdRef.current }),
      }).catch(() => {})
    }
    router.push(`/ai-interview/${sessionId}/complete?reason=timeout`)
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  // ==================== EYE DETECTION ====================
  const startEyeDetection = useCallback(() => {
    eyeIntervalRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current || !pySessionIdRef.current) return
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      canvas.width = 320
      canvas.height = 240
      ctx.drawImage(videoRef.current, 0, 0, 320, 240)
      const frameData = canvas.toDataURL('image/jpeg', 0.7)
      try {
        await fetch('/api/ai-interview/eye-detection/frame', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: pySessionIdRef.current,
            frame_data: frameData,
            timestamp: new Date().toISOString(),
          }),
        })
      } catch (e) {
        // Eye detection failure is non-critical
      }
    }, 3000) // Every 3 seconds
  }, [])

  // ==================== RECORDING ====================
  const startRecording = useCallback(() => {
    if (!streamRef.current || isMuted) return
    try {
      const audioStream = new MediaStream(streamRef.current.getAudioTracks())
      const preferredMimeTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']
      const selectedMimeType = preferredMimeTypes.find((t) => MediaRecorder.isTypeSupported(t))
      const recorder = selectedMimeType
        ? new MediaRecorder(audioStream, { mimeType: selectedMimeType })
        : new MediaRecorder(audioStream)
      audioChunksRef.current = []
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }

      // Start a full-turn recording; a single finalized blob is more robust for STT.
      recorder.start()
      setIsRecording(true)
      setStatus('recording')

      // Stop only when candidate is quiet for a continuous 15s gap after speaking.
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
      if (AudioContextClass && audioStream.getAudioTracks().length > 0) {
        const audioContext = new AudioContextClass()
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 2048
        const dataArray = new Uint8Array(analyser.fftSize)
        const source = audioContext.createMediaStreamSource(audioStream)
        source.connect(analyser)

        monitorAudioContextRef.current = audioContext
        hasDetectedVoiceRef.current = false
        lastVoiceAtRef.current = Date.now()

        silenceMonitorRef.current = setInterval(() => {
          analyser.getByteTimeDomainData(dataArray)
          let sumSquares = 0
          for (let i = 0; i < dataArray.length; i += 1) {
            const normalized = (dataArray[i] - 128) / 128
            sumSquares += normalized * normalized
          }
          const rms = Math.sqrt(sumSquares / dataArray.length)
          const now = Date.now()

          if (rms > SILENCE_THRESHOLD_RMS) {
            hasDetectedVoiceRef.current = true
            lastVoiceAtRef.current = now
            return
          }

          if (hasDetectedVoiceRef.current && now - lastVoiceAtRef.current >= SILENCE_GAP_MS) {
            stopRecordingAndProcess()
          }
        }, 200)
      }
    } catch (e) {
      setStatus('ready')
    }
  }, [isMuted, SILENCE_GAP_MS, SILENCE_THRESHOLD_RMS])

  const askQuestionAndListen = useCallback((questionText: string) => {
    if (!questionText?.trim()) return
    setAlexMessage(questionText)
    setStatus('ai_speaking')
    speakText(questionText, () => {
      setTimeout(() => startRecording(), 400)
    })
  }, [startRecording])

  const stopRecordingAndProcess = useCallback(async () => {
    if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') return
    clearInterval(silenceMonitorRef.current!)
    silenceMonitorRef.current = null
    if (monitorAudioContextRef.current) {
      monitorAudioContextRef.current.close().catch(() => {})
      monitorAudioContextRef.current = null
    }
    setIsRecording(false)
    setStatus('processing')

    mediaRecorderRef.current.stop()
    await new Promise<void>(res => { mediaRecorderRef.current!.onstop = () => res() })

    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
    audioChunksRef.current = []

    if (audioBlob.size < 1000) {
      // Too short, retry recording
      setTimeout(() => startRecording(), 1000)
      return
    }

    await transcribeAndProcess(audioBlob)
  }, [startRecording])

  const transcribeAndProcess = async (audioBlob: Blob) => {
    const sid = pySessionIdRef.current
    if (!sid) return
    try {
      // Step 1: Transcribe
      const formData = new FormData()
      formData.append('file', audioBlob, 'audio.webm')
      const transcribeRes = await fetch(`/api/ai-interview/interview/transcribe?session_id=${sid}`, {
        method: 'POST',
        body: formData,
      })
      const transcribeData = await transcribeRes.json()
      const transcript = transcribeData.transcript || ''

      if (!transcript || transcribeData.status === 'silence_detected') {
        setAlexMessage("I didn't catch that. Please try answering again.")
        setTimeout(() => startRecording(), 1200)
        return
      }

      setLastTranscript(transcript)
      setAlexMessage('Let me evaluate your response...')

      // Step 2: Process answer
      const answerRes = await fetch('/api/ai-interview/interview/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sid,
          answer_text: transcript,
          question_id: questionNumber,
        }),
      })

      if (answerRes.status === 410) {
        // Time expired
        handleTimerExpired()
        return
      }

      const answerData = await answerRes.json()

      if (answerData.status === 'interview_complete') {
        setStatus('completed')
        setAlexMessage(answerData.alex_response || 'Thank you for completing the interview!')
        sessionStorage.setItem('ai_interview_result', JSON.stringify({
          finalScore: answerData.final_score,
          status: 'completed',
          totalQuestions,
        }))
        setTimeout(() => {
          router.push(`/ai-interview/${sessionId}/complete`)
        }, 3000)
        return
      }

      // Continue with next question turn
      if (answerData.alex_response) {
        setAlexMessage(answerData.alex_response)
      }

      if (answerData.next_question) {
        setCurrentQuestion(answerData.next_question.question)
        setQuestionNumber(answerData.question_number || questionNumber + 1)
      }

      const nextQuestionText = answerData.next_question?.question || ''
      if (nextQuestionText.trim()) {
        askQuestionAndListen(nextQuestionText)
      } else {
        setStatus('ready')
      }

    } catch (err) {
      console.error('Error processing answer:', err)
      setAlexMessage('There was an error. Please try again.')
      setTimeout(() => startRecording(), 2000)
    }
  }

  // Browser TTS
  const speakText = (text: string, onEnd?: () => void) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      onEnd?.()
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.onend = () => {
      setStatus('ready')
      onEnd?.()
    }
    utterance.onerror = () => {
      setStatus('ready')
      onEnd?.()
    }
    window.speechSynthesis.speak(utterance)
  }

  // ==================== CONTROLS ====================
  const toggleMute = () => {
    if (isRecording) {
      stopRecordingAndProcess()
      return
    }

    const newMuted = !isMuted
    setIsMuted(newMuted)
    streamRef.current?.getAudioTracks().forEach(t => { t.enabled = !newMuted })
  }

  const endInterview = async () => {
    if (!window.confirm('Are you sure you want to end the interview?')) return

    clearInterval(timerRef.current!)
    clearInterval(eyeIntervalRef.current!)
    clearInterval(silenceMonitorRef.current!)
    if (monitorAudioContextRef.current) {
      monitorAudioContextRef.current.close().catch(() => {})
      monitorAudioContextRef.current = null
    }
    streamRef.current?.getTracks().forEach(t => t.stop())
    window.speechSynthesis?.cancel()
    setStatus('completed')

    if (pySessionIdRef.current) {
      await fetch('/api/ai-interview/interview/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: pySessionIdRef.current }),
      }).catch(() => {})
    }
    router.push(`/ai-interview/${sessionId}/complete`)
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current!)
      clearInterval(eyeIntervalRef.current!)
      clearInterval(silenceMonitorRef.current!)
      if (monitorAudioContextRef.current) {
        monitorAudioContextRef.current.close().catch(() => {})
      }
      streamRef.current?.getTracks().forEach(t => t.stop())
      window.speechSynthesis?.cancel()
    }
  }, [])

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <p className="text-xl mb-4">Failed to initialize interview</p>
          <Button onClick={() => router.back()} variant="outline">Go Back</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Hidden canvas for eye detection */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 bg-gray-800 border-b border-gray-700">
        <h1 className="text-lg font-semibold">AI Interview Session</h1>
        <div className="flex items-center gap-6">
          <span className="text-sm text-gray-400">
            Question {questionNumber} of {totalQuestions}
          </span>
          <div className={`flex items-center gap-2 font-mono text-lg font-bold ${remainingSeconds < 300 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
            <Clock suppressHydrationWarning className="w-5 h-5" />
            {formatTime(remainingSeconds)}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto p-6 space-y-5">
        {/* Video feeds */}
        <div className="grid grid-cols-2 gap-5">
          {/* AI panel */}
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="aspect-video bg-gradient-to-br from-indigo-900 to-purple-900 rounded-lg flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-indigo-500/30 flex items-center justify-center mb-3 relative">
                  <span className="text-4xl">🤖</span>
                  {status === 'ai_speaking' && (
                    <div className="absolute inset-0 rounded-full border-2 border-indigo-400 animate-ping" />
                  )}
                </div>
                <p className="text-white font-medium">Alex (AI Interviewer)</p>
                <p className="text-indigo-300 text-xs mt-1">
                  {status === 'ai_speaking' ? '🔊 Speaking...' : 'Listening'}
                </p>
              </div>
              <p className="text-xs text-gray-400 mt-2">Powered by HireVerse AI</p>
            </CardContent>
          </Card>

          {/* Candidate camera */}
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden relative">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                {!cameraReady && (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                    <Camera suppressHydrationWarning className="w-8 h-8 animate-pulse" />
                  </div>
                )}
                {isRecording && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-600 rounded-full px-2 py-1">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span className="text-xs font-medium">REC</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-2">{session?.candidateName || 'You'}</p>
            </CardContent>
          </Card>
        </div>

        {/* Alex's message */}
        {alexMessage && (
          <Card className="bg-indigo-900/40 border-indigo-700/50">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-indigo-300 mb-1">💬 Alex:</p>
              <p className="text-white text-sm leading-relaxed">{alexMessage}</p>
            </CardContent>
          </Card>
        )}

        {/* Candidate's transcription */}
        {lastTranscript && (
          <Card className="bg-yellow-900/20 border-yellow-700/40">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-yellow-400 mb-1">Your Response:</p>
              <p className="text-yellow-100 text-sm italic">"{lastTranscript}"</p>
            </CardContent>
          </Card>
        )}

        {/* Controls */}
        <div className="flex justify-center items-center gap-4">
          <div className={`flex items-center gap-2 text-sm ${isRecording ? 'text-red-400' : 'text-gray-400'}`}>
            {isRecording ? (
              <><div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" /> Recording...</>
            ) : status === 'processing' ? (
              <><div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" /> Processing...</>
            ) : (
              <><MicOff suppressHydrationWarning className="w-4 h-4" /> {isMuted ? 'Muted' : 'Ready'}</>
            )}
          </div>

          <Button
            onClick={toggleMute}
            variant={isMuted ? 'destructive' : 'outline'}
            size="sm"
            className={isMuted ? 'bg-red-600 text-white' : 'border-gray-600 text-gray-200'}
          >
            {isMuted ? <><MicOff suppressHydrationWarning className="w-4 h-4 mr-1" /> Unmute</> : <><Mic suppressHydrationWarning className="w-4 h-4 mr-1" /> Mute</>}
          </Button>

          <Button onClick={endInterview} variant="destructive" size="sm">
            <Phone suppressHydrationWarning className="w-4 h-4 mr-1" /> End Interview
          </Button>
        </div>

        {/* Status indicator */}
        <div className="text-center">
          <span className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full">
            {status === 'initializing' && '⏳ Initializing...'}
            {status === 'ready' && '✅ Ready — speak your answer'}
            {status === 'recording' && '🎙️ Recording — press Mute to submit, or pause 15s to auto-stop'}
            {status === 'processing' && '⚙️ Evaluating your response...'}
            {status === 'ai_speaking' && '🔊 Alex is speaking...'}
            {status === 'completed' && '🎉 Interview completed!'}
          </span>
        </div>
      </div>
    </div>
  )
}

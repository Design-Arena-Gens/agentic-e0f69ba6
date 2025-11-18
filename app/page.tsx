'use client'

import { useState } from 'react'
import CallSetup from './components/CallSetup'
import ActiveCall from './components/ActiveCall'
import CallSummary from './components/CallSummary'

export interface CallConfig {
  phoneNumber: string
  purpose: string
  talkingPoints: string[]
  handoffConditions: string[]
  recordingConsent: boolean
}

export interface CallTranscript {
  timestamp: string
  speaker: 'assistant' | 'caller'
  message: string
}

export default function Home() {
  const [stage, setStage] = useState<'setup' | 'active' | 'summary'>('setup')
  const [callConfig, setCallConfig] = useState<CallConfig | null>(null)
  const [transcript, setTranscript] = useState<CallTranscript[]>([])

  const handleStartCall = (config: CallConfig) => {
    setCallConfig(config)
    setStage('active')
  }

  const handleEndCall = () => {
    setStage('summary')
  }

  const handleNewCall = () => {
    setTranscript([])
    setCallConfig(null)
    setStage('setup')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-indigo-900 mb-2">NovaCall</h1>
          <p className="text-lg text-gray-700">AI-Powered Call Assistant for Manohar Kumar Sah</p>
        </header>

        {stage === 'setup' && <CallSetup onStartCall={handleStartCall} />}

        {stage === 'active' && callConfig && (
          <ActiveCall
            config={callConfig}
            transcript={transcript}
            setTranscript={setTranscript}
            onEndCall={handleEndCall}
          />
        )}

        {stage === 'summary' && callConfig && (
          <CallSummary
            config={callConfig}
            transcript={transcript}
            onNewCall={handleNewCall}
          />
        )}
      </div>
    </main>
  )
}

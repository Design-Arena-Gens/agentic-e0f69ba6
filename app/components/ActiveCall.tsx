'use client'

import { useEffect, useState, useRef } from 'react'
import { CallConfig, CallTranscript } from '../page'

interface Props {
  config: CallConfig
  transcript: CallTranscript[]
  setTranscript: (transcript: CallTranscript[]) => void
  onEndCall: () => void
}

export default function ActiveCall({ config, transcript, setTranscript, onEndCall }: Props) {
  const [isConnected, setIsConnected] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [silenceTimer, setSilenceTimer] = useState(0)
  const [clarificationCount, setClarificationCount] = useState(0)
  const [currentStatus, setCurrentStatus] = useState('Initializing...')
  const [handoffTriggered, setHandoffTriggered] = useState(false)
  const transcriptEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript])

  useEffect(() => {
    setTimeout(() => {
      setIsConnected(true)
      setCurrentStatus('Connected')

      if (config.recordingConsent) {
        addMessage('assistant', 'Hello, this is NovaCall, an AI assistant calling on behalf of Manohar Kumar Sah. This call is being recorded for quality and reference purposes. Is now a good time to talk?')
      } else {
        addMessage('assistant', `Hello, this is NovaCall, an AI assistant calling on behalf of Manohar Kumar Sah regarding ${config.purpose}. Is now a good time to talk?`)
      }
    }, 1500)
  }, [])

  const addMessage = (speaker: 'assistant' | 'caller', message: string) => {
    const newMessage: CallTranscript = {
      timestamp: new Date().toISOString(),
      speaker,
      message
    }
    setTranscript([...transcript, newMessage])
  }

  const handleHandoff = (reason: string) => {
    setHandoffTriggered(true)
    setCurrentStatus(`Handoff triggered: ${reason}`)
    addMessage('assistant', 'Let me connect you directly with Manohar. Please hold.')
    setTimeout(() => {
      onEndCall()
    }, 2000)
  }

  const simulateCallerResponse = (response: string) => {
    addMessage('caller', response)
    setSilenceTimer(0)

    const lowerResponse = response.toLowerCase()

    if (lowerResponse.includes('speak with manohar') ||
        lowerResponse.includes('talk to manohar') ||
        lowerResponse.includes('transfer')) {
      handleHandoff('Caller requested to speak with Manohar')
      return
    }

    if (lowerResponse.includes('not available') ||
        lowerResponse.includes('not interested') ||
        lowerResponse.includes('busy')) {
      addMessage('assistant', 'I completely understand. Thank you for your time. Manohar will follow up via email. Have a great day!')
      setTimeout(() => onEndCall(), 1500)
      return
    }

    if (lowerResponse.includes('yes') || lowerResponse.includes('good time')) {
      addMessage('assistant', `Great! I'm calling to ${config.purpose}. ${config.talkingPoints[0]}`)
    } else if (lowerResponse.includes('question') || lowerResponse.includes('clarify')) {
      if (clarificationCount >= 2) {
        handleHandoff('Maximum clarification attempts reached')
      } else {
        setClarificationCount(clarificationCount + 1)
        addMessage('assistant', "I'm helping Manohar with scheduling and initial communications. Could you clarify your question?")
      }
    } else {
      addMessage('assistant', 'Thank you for that information. Is there anything else you\'d like to discuss regarding this matter?')
    }
  }

  useEffect(() => {
    if (!isConnected || handoffTriggered) return

    const interval = setInterval(() => {
      setSilenceTimer(prev => {
        const newValue = prev + 1
        if (newValue >= 5) {
          handleHandoff('Caller silent for more than 5 seconds')
          return 0
        }
        return newValue
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isConnected, handoffTriggered])

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Active Call</h2>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="text-sm text-gray-600">{currentStatus}</span>
            </div>
          </div>

          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600">
              <strong>Calling:</strong> {config.phoneNumber}
            </div>
            <div className="text-sm text-gray-600">
              <strong>Purpose:</strong> {config.purpose}
            </div>
          </div>

          <div className="h-96 overflow-y-auto bg-gray-50 rounded-lg p-4 mb-4 space-y-3">
            {transcript.map((entry, index) => (
              <div
                key={index}
                className={`flex ${entry.speaker === 'assistant' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    entry.speaker === 'assistant'
                      ? 'bg-indigo-100 text-indigo-900'
                      : 'bg-blue-100 text-blue-900'
                  }`}
                >
                  <div className="text-xs font-semibold mb-1">
                    {entry.speaker === 'assistant' ? 'NovaCall' : 'Caller'}
                  </div>
                  <div className="text-sm">{entry.message}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>

          {!handoffTriggered && isConnected && (
            <div className="space-y-2">
              <div className="text-sm text-gray-600 mb-2">Simulate caller responses:</div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => simulateCallerResponse('Yes, good time to talk')}
                  className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm"
                >
                  Yes, good time
                </button>
                <button
                  onClick={() => simulateCallerResponse('Can I speak with Manohar directly?')}
                  className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 text-sm"
                >
                  Transfer to Manohar
                </button>
                <button
                  onClick={() => simulateCallerResponse('Not available right now')}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm"
                >
                  Not available
                </button>
                <button
                  onClick={() => simulateCallerResponse('I have a question about something else')}
                  className="px-3 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 text-sm"
                >
                  Ask off-topic question
                </button>
              </div>
            </div>
          )}

          <button
            onClick={onEndCall}
            className="w-full mt-4 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700"
          >
            End Call
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Call Info</h3>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Talking Points</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                {config.talkingPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-indigo-600">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Handoff Conditions</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                {config.handoffConditions.map((condition, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-red-600">•</span>
                    <span>{condition}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm">
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600">Silence Timer:</span>
                  <span className={`font-semibold ${silenceTimer >= 3 ? 'text-red-600' : 'text-gray-800'}`}>
                    {silenceTimer}s / 5s
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Clarifications Used:</span>
                  <span className={`font-semibold ${clarificationCount >= 2 ? 'text-red-600' : 'text-gray-800'}`}>
                    {clarificationCount} / 2
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

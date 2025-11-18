'use client'

import { CallConfig, CallTranscript } from '../page'

interface Props {
  config: CallConfig
  transcript: CallTranscript[]
  onNewCall: () => void
}

export default function CallSummary({ config, transcript, onNewCall }: Props) {
  const formatDuration = () => {
    if (transcript.length === 0) return '0s'
    const start = new Date(transcript[0].timestamp)
    const end = new Date(transcript[transcript.length - 1].timestamp)
    const duration = Math.floor((end.getTime() - start.getTime()) / 1000)
    return `${duration}s`
  }

  const generateSummary = () => {
    const callerMessages = transcript.filter(t => t.speaker === 'caller')
    const assistantMessages = transcript.filter(t => t.speaker === 'assistant')

    let outcome = 'Call completed'
    const lastMessage = transcript[transcript.length - 1]?.message.toLowerCase() || ''

    if (lastMessage.includes('connect you directly') || lastMessage.includes('transfer')) {
      outcome = 'Transferred to Manohar'
    } else if (lastMessage.includes('not interested') || lastMessage.includes('not available')) {
      outcome = 'Caller unavailable - follow-up needed'
    } else if (lastMessage.includes('thank you')) {
      outcome = 'Call completed successfully'
    }

    return {
      outcome,
      totalExchanges: transcript.length,
      callerResponses: callerMessages.length,
      assistantMessages: assistantMessages.length,
    }
  }

  const summary = generateSummary()

  const exportTranscript = () => {
    const content = transcript.map(t =>
      `[${new Date(t.timestamp).toLocaleTimeString()}] ${t.speaker === 'assistant' ? 'NovaCall' : 'Caller'}: ${t.message}`
    ).join('\n')

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `novacall-transcript-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyToClipboard = () => {
    const content = transcript.map(t =>
      `[${new Date(t.timestamp).toLocaleTimeString()}] ${t.speaker === 'assistant' ? 'NovaCall' : 'Caller'}: ${t.message}`
    ).join('\n')
    navigator.clipboard.writeText(content)
    alert('Transcript copied to clipboard!')
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-lg shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-green-100 rounded-full mb-4">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Call Summary</h2>
          <p className="text-gray-600">Review and export the call transcript</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-indigo-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-indigo-900 mb-3">Call Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Phone Number:</span>
                <span className="font-medium text-gray-800">{config.phoneNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Purpose:</span>
                <span className="font-medium text-gray-800">{config.purpose}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium text-gray-800">{formatDuration()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Recording Consent:</span>
                <span className="font-medium text-gray-800">{config.recordingConsent ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-green-900 mb-3">Call Metrics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Outcome:</span>
                <span className="font-medium text-gray-800">{summary.outcome}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Exchanges:</span>
                <span className="font-medium text-gray-800">{summary.totalExchanges}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Caller Responses:</span>
                <span className="font-medium text-gray-800">{summary.callerResponses}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Assistant Messages:</span>
                <span className="font-medium text-gray-800">{summary.assistantMessages}</span>
              </div>
            </div>
          </div>
        </div>

        {config.recordingConsent && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Call Transcript</h3>
            <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
              {transcript.map((entry, index) => (
                <div key={index} className="mb-3 pb-3 border-b border-gray-200 last:border-0">
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-20 text-xs font-semibold ${
                      entry.speaker === 'assistant' ? 'text-indigo-600' : 'text-blue-600'
                    }`}>
                      {entry.speaker === 'assistant' ? 'NovaCall' : 'Caller'}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-800">{entry.message}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!config.recordingConsent && (
          <div className="mb-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>Note:</strong> No transcript available as recording consent was not provided.
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-4">
          <button
            onClick={onNewCall}
            className="flex-1 min-w-[200px] py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
          >
            Start New Call
          </button>

          {config.recordingConsent && (
            <>
              <button
                onClick={copyToClipboard}
                className="flex-1 min-w-[200px] py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700"
              >
                Copy Transcript
              </button>
              <button
                onClick={exportTranscript}
                className="flex-1 min-w-[200px] py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700"
              >
                Export Transcript
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

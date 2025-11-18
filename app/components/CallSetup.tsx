'use client'

import { useState } from 'react'
import { CallConfig } from '../page'

interface Props {
  onStartCall: (config: CallConfig) => void
}

export default function CallSetup({ onStartCall }: Props) {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [purpose, setPurpose] = useState('')
  const [talkingPoints, setTalkingPoints] = useState([''])
  const [handoffConditions, setHandoffConditions] = useState([
    'Caller requests to speak with Manohar directly',
    'Caller remains silent for more than 5 seconds',
    'Caller asks unanticipated questions after 2 clarification attempts'
  ])
  const [recordingConsent, setRecordingConsent] = useState(false)

  const addTalkingPoint = () => {
    setTalkingPoints([...talkingPoints, ''])
  }

  const updateTalkingPoint = (index: number, value: string) => {
    const updated = [...talkingPoints]
    updated[index] = value
    setTalkingPoints(updated)
  }

  const removeTalkingPoint = (index: number) => {
    setTalkingPoints(talkingPoints.filter((_, i) => i !== index))
  }

  const addHandoffCondition = () => {
    setHandoffConditions([...handoffConditions, ''])
  }

  const updateHandoffCondition = (index: number, value: string) => {
    const updated = [...handoffConditions]
    updated[index] = value
    setHandoffConditions(updated)
  }

  const removeHandoffCondition = (index: number) => {
    setHandoffConditions(handoffConditions.filter((_, i) => i !== index))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const filteredTalkingPoints = talkingPoints.filter(p => p.trim())
    const filteredHandoffConditions = handoffConditions.filter(c => c.trim())

    if (!phoneNumber || !purpose || filteredTalkingPoints.length === 0) {
      alert('Please fill in all required fields')
      return
    }

    onStartCall({
      phoneNumber,
      purpose,
      talkingPoints: filteredTalkingPoints,
      handoffConditions: filteredHandoffConditions,
      recordingConsent
    })
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Call Configuration</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+1 (555) 123-4567"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Call Purpose *
          </label>
          <input
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="e.g., Follow up on AI/ML job application"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Talking Points *
          </label>
          <div className="space-y-2">
            {talkingPoints.map((point, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={point}
                  onChange={(e) => updateTalkingPoint(index, e.target.value)}
                  placeholder={`Talking point ${index + 1}`}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                {talkingPoints.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTalkingPoint(index)}
                    className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addTalkingPoint}
            className="mt-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200"
          >
            + Add Talking Point
          </button>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Handoff Conditions
          </label>
          <div className="space-y-2">
            {handoffConditions.map((condition, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={condition}
                  onChange={(e) => updateHandoffCondition(index, e.target.value)}
                  placeholder={`Condition ${index + 1}`}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                {handoffConditions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeHandoffCondition(index)}
                    className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addHandoffCondition}
            className="mt-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200"
          >
            + Add Condition
          </button>
        </div>

        <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <input
            type="checkbox"
            id="recordingConsent"
            checked={recordingConsent}
            onChange={(e) => setRecordingConsent(e.target.checked)}
            className="w-5 h-5 text-indigo-600"
          />
          <label htmlFor="recordingConsent" className="text-sm text-gray-700">
            <strong>Recording Consent:</strong> I confirm that the caller will be informed about call recording and transcript generation
          </label>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Start Call
        </button>
      </form>
    </div>
  )
}

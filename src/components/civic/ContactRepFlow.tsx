'use client'

import { useState } from 'react'
import { X, Mail, Phone, MapPin, ChevronRight, CheckCircle, Copy, ExternalLink } from 'lucide-react'
import { getRepresentatives } from '@/lib/geo/representatives'
import type { Representative } from '@/constants/representatives'

interface ContactRepFlowProps {
  civicItem: {
    id: string
    title: string
    summary: string
    slug: string
    districtIds: string[]
  }
  onClose: () => void
  onComplete?: () => void
}

type Step = 'select-rep' | 'select-method' | 'compose' | 'confirm'
type Method = 'email' | 'phone' | 'office'

export function ContactRepFlow({ civicItem, onClose, onComplete }: ContactRepFlowProps) {
  const [step, setStep] = useState<Step>('select-rep')
  const [selectedRep, setSelectedRep] = useState<Representative | null>(null)
  const [method, setMethod] = useState<Method>('email')
  const [copied, setCopied] = useState(false)

  const districtIds = civicItem.districtIds as string[]
  const representatives = getRepresentatives(districtIds)

  const emailSubject = `RE: ${civicItem.title}`
  const emailBody = `Dear ${selectedRep?.title} ${selectedRep?.name},

I am writing to you as a constituent regarding: ${civicItem.title}.

${civicItem.summary}

This issue directly affects our community and I urge you to take action. I would appreciate hearing your position on this matter and what steps you plan to take.

Thank you for your public service and for taking the time to read my message.

Sincerely,
[Your Name]
[Your Address]
[Your Phone Number]`

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleConfirmSent = async () => {
    // Record CONTACT_REP engagement
    try {
      await fetch(`/api/civic-items/${civicItem.slug}/engage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CONTACT_REP' }),
      })
    } catch {}
    onComplete?.()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}>
      <div
        className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden"
        style={{ background: 'var(--co-bg)', border: '1px solid var(--co-border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--co-border)' }}>
          <div>
            <h2 className="text-base font-semibold" style={{ color: 'var(--co-text)' }}>
              Contact Your Representative
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--co-text-3)' }}>
              {civicItem.title.slice(0, 60)}{civicItem.title.length > 60 ? '…' : ''}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5" style={{ color: 'var(--co-text-3)' }}>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Steps */}
        <div className="p-5 max-h-[70vh] overflow-y-auto">

          {/* Step 1: Select rep */}
          {step === 'select-rep' && (
            <div>
              <p className="label mb-3">Your representatives on this issue</p>
              <div className="space-y-2">
                {representatives.map((rep) => (
                  <button
                    key={rep.id}
                    onClick={() => { setSelectedRep(rep); setStep('select-method') }}
                    className="w-full flex items-center gap-3 rounded-xl p-3 text-left transition-all"
                    style={{ border: '1px solid var(--co-border)', background: 'var(--co-bg-2)' }}
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ background: 'var(--co-brand)' }}
                    >
                      {rep.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold" style={{ color: 'var(--co-text)' }}>{rep.name}</p>
                      <p className="text-xs" style={{ color: 'var(--co-text-3)' }}>{rep.title} · {rep.district}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--co-text-3)' }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Select method */}
          {step === 'select-method' && selectedRep && (
            <div>
              <p className="label mb-3">Contact {selectedRep.name} via</p>
              <div className="space-y-2">
                {[
                  { key: 'email' as Method, icon: Mail, label: 'Email', detail: selectedRep.email },
                  { key: 'phone' as Method, icon: Phone, label: 'Call', detail: selectedRep.phone },
                  { key: 'office' as Method, icon: MapPin, label: 'Visit Office', detail: selectedRep.officeAddress },
                ].map(({ key, icon: Icon, label, detail }) => (
                  <button
                    key={key}
                    onClick={() => { setMethod(key); setStep('compose') }}
                    className="w-full flex items-center gap-3 rounded-xl p-3 text-left transition-all"
                    style={{ border: '1px solid var(--co-border)', background: 'var(--co-bg-2)' }}
                  >
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: 'var(--co-brand-bg)' }}
                    >
                      <Icon className="h-4 w-4" style={{ color: 'var(--co-brand)' }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium" style={{ color: 'var(--co-text)' }}>{label}</p>
                      <p className="truncate text-xs" style={{ color: 'var(--co-text-3)' }}>{detail}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--co-text-3)' }} />
                  </button>
                ))}
              </div>
              <button onClick={() => setStep('select-rep')} className="mt-4 text-xs" style={{ color: 'var(--co-text-3)' }}>
                ← Back
              </button>
            </div>
          )}

          {/* Step 3: Compose / action */}
          {step === 'compose' && selectedRep && (
            <div>
              {method === 'email' && (
                <>
                  <p className="label mb-3">Pre-filled email template</p>
                  <div className="mb-3 rounded-lg p-3 text-xs" style={{ background: 'var(--co-bg-3)', border: '1px solid var(--co-border)' }}>
                    <p className="font-medium mb-1" style={{ color: 'var(--co-text-2)' }}>Subject: {emailSubject}</p>
                    <pre className="whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--co-text-3)', fontFamily: 'inherit' }}>
                      {emailBody}
                    </pre>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`mailto:${selectedRep.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
                      className="btn btn-primary flex-1 flex items-center justify-center gap-2 text-sm"
                      onClick={() => setTimeout(() => setStep('confirm'), 1500)}
                    >
                      <Mail className="h-4 w-4" />
                      Open in Mail
                    </a>
                    <button
                      onClick={() => handleCopy(`Subject: ${emailSubject}\n\n${emailBody}`)}
                      className="btn btn-secondary flex items-center gap-2 text-sm"
                    >
                      {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </>
              )}

              {method === 'phone' && (
                <>
                  <p className="label mb-3">Call script</p>
                  <div className="mb-3 rounded-lg p-3 text-xs" style={{ background: 'var(--co-bg-3)', border: '1px solid var(--co-border)' }}>
                    <p className="leading-relaxed" style={{ color: 'var(--co-text-3)' }}>
                      &quot;Hi, my name is [Your Name] and I&apos;m a constituent calling about {civicItem.title}. I want to express my support/concern and urge {selectedRep.name} to take action on this issue. Thank you.&quot;
                    </p>
                  </div>
                  <a
                    href={`tel:${selectedRep.phone.replace(/\D/g, '')}`}
                    className="btn btn-primary w-full flex items-center justify-center gap-2 text-sm"
                    onClick={() => setTimeout(() => setStep('confirm'), 500)}
                  >
                    <Phone className="h-4 w-4" />
                    Call {selectedRep.phone}
                  </a>
                </>
              )}

              {method === 'office' && (
                <>
                  <p className="label mb-3">Office information</p>
                  <div className="mb-3 rounded-lg p-4" style={{ background: 'var(--co-bg-3)', border: '1px solid var(--co-border)' }}>
                    <p className="text-sm font-medium mb-1" style={{ color: 'var(--co-text)' }}>{selectedRep.name}</p>
                    <p className="text-xs mb-2" style={{ color: 'var(--co-text-3)' }}>{selectedRep.officeAddress}</p>
                    <a href={selectedRep.website} target="_blank" rel="noopener noreferrer" className="text-xs font-medium" style={{ color: 'var(--co-brand)' }}>
                      Visit website <ExternalLink className="inline h-3 w-3" />
                    </a>
                  </div>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(selectedRep.officeAddress)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary w-full flex items-center justify-center gap-2 text-sm"
                    onClick={() => setTimeout(() => setStep('confirm'), 500)}
                  >
                    <MapPin className="h-4 w-4" />
                    Get Directions
                  </a>
                </>
              )}

              <button onClick={() => setStep('select-method')} className="mt-3 text-xs" style={{ color: 'var(--co-text-3)' }}>
                ← Back
              </button>
            </div>
          )}

          {/* Step 4: Confirm */}
          {step === 'confirm' && (
            <div className="text-center py-4">
              <CheckCircle className="mx-auto mb-3 h-12 w-12" style={{ color: 'var(--co-success)' }} />
              <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--co-text)' }}>
                Did you send it?
              </h3>
              <p className="text-sm mb-5" style={{ color: 'var(--co-text-3)' }}>
                Every contact counts. Confirm that you reached out to {selectedRep?.name}.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmSent}
                  className="btn btn-primary flex-1 text-sm"
                >
                  Yes, I contacted them
                </button>
                <button
                  onClick={onClose}
                  className="btn btn-secondary text-sm"
                >
                  Not yet
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

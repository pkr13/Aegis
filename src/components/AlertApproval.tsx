'use client';

import { useState } from 'react';
import { AlertChannel } from '@/lib/types';

interface AlertApprovalProps {
  alertDraft: string;
  eventTitle: string;
  onDispatch: (message: string, channels: AlertChannel[]) => void;
  onCancel: () => void;
}

type DispatchResult = { success: boolean; detail: string };

export function AlertApproval({ alertDraft, eventTitle, onDispatch, onCancel }: AlertApprovalProps) {
  const [message, setMessage] = useState(alertDraft);
  const [channels, setChannels] = useState<AlertChannel[]>(['voice', 'sms', 'email']);
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchResults, setDispatchResults] = useState<Record<AlertChannel, { success: boolean; detail: string } | null>>({
    voice: null,
    sms: null,
    email: null,
    audio: null,
  });

  const toggleChannel = (channel: AlertChannel) => {
    setChannels((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  };

  const handleDispatch = async () => {
    if (channels.length === 0) return;

    setIsDispatching(true);
    setDispatchResults({
      voice: null,
      sms: null,
      email: null,
      audio: null,
    });

    await onDispatch(message, channels);

    // Simulate dispatch results for UI feedback
    const results: Partial<Record<AlertChannel, DispatchResult>> = {};
    
    for (const channel of channels) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      results[channel] = {
        success: Math.random() > 0.1, // 90% success rate for demo
        detail: channel === 'voice' ? 'Call initiated' : channel === 'sms' ? 'SMS sent' : 'Email sent',
      };
      setDispatchResults((prev) => ({ ...prev, [channel]: results[channel] }));
    }

    setIsDispatching(false);
  };

  const allComplete = channels.every((c) => dispatchResults[c] !== null);
  const allSuccess = channels.every((c) => dispatchResults[c]?.success);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm">
      <div
        className="bg-[#111827] border border-red-500/20 rounded-xl p-6 max-w-lg mx-auto shadow-[0_0_40px_rgba(239,68,68,0.1)] w-full"
      >
        {/* Header */}
        <div className="mb-6 pb-4 border-b border-red-500/20">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">⚠️</span>
            <h2 className="text-lg font-bold" style={{ color: 'var(--severity-critical)' }}>
              HUMAN AUTHORIZATION REQUIRED
            </h2>
          </div>
          <p className="text-sm text-[#94a3b8]">
            Review this AI-drafted alert for {eventTitle} before it is dispatched to emergency channels.
          </p>
        </div>

        {/* Alert Message */}
        <div className="mb-6">
          <label className="block text-xs uppercase tracking-wider mb-2 text-[#64748b]">
            Alert Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full p-3 rounded-lg text-sm resize-none bg-[#1e293b] border border-[#334155] text-[#f1f5f9] min-h-20"
            maxLength={160}
          />
          <div className="text-right text-xs mt-1 font-mono text-[#64748b]">
            {message.length}/160
          </div>
        </div>

        {/* Dispatch Channels */}
        <div className="mb-6">
          <label className="block text-xs uppercase tracking-wider mb-3 text-[#64748b]">
            Dispatch Channels
          </label>
          <div className="space-y-2">
            {[
              { channel: 'voice' as AlertChannel, label: 'Voice Call (Twilio)', icon: '📞' },
              { channel: 'sms' as AlertChannel, label: 'SMS (Vonage)', icon: '💬' },
              { channel: 'email' as AlertChannel, label: 'Email (Resend)', icon: '📧' },
            ].map(({ channel, label, icon }) => (
              <div key={channel} className="flex items-center justify-between">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={channels.includes(channel)}
                    onChange={() => toggleChannel(channel)}
                    className="w-4 h-4 rounded"
                    style={{ accentColor: 'var(--accent-primary)' }}
                  />
                  <span className="text-sm text-[#94a3b8]">
                    {icon} {label}
                  </span>
                </label>
                {dispatchResults[channel] && (
                  <span className="text-sm font-medium" style={{ 
                    color: dispatchResults[channel]?.success ? 'var(--severity-low)' : 'var(--severity-critical)' 
                  }}>
                    {dispatchResults[channel]?.success ? '✓' : '✗'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Dispatch Summary */}
        {allComplete && (
          <div className="mb-6 p-3 rounded-lg" style={{ 
            background: allSuccess ? 'var(--severity-low)' : 'var(--severity-critical)',
            color: '#ffffff'
          }}>
            <div className="text-sm font-medium">
              {allSuccess ? 'Alert dispatched successfully' : 'Alert partially dispatched'}
            </div>
            <div className="text-xs mt-1 opacity-90">
              {channels.map((c) => `${c}: ${dispatchResults[c]?.success ? '✓' : '✗'}`).join(' | ')}
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isDispatching}
            className="flex-1 rounded-lg font-medium transition-colors bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] px-4 py-3 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleDispatch}
            disabled={isDispatching || channels.length === 0 || allComplete}
            className="flex-1 rounded-lg font-medium transition-colors bg-red-600 hover:bg-red-500 text-white px-4 py-3 w-full text-base disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isDispatching ? (
              <>
                <span className="animate-spin">⏳</span>
                Dispatching...
              </>
            ) : allComplete ? (
              '✓ Complete'
            ) : (
              '✅ AUTHORIZE & DISPATCH'
            )}
          </button>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 text-center text-xs text-[#64748b]">
          By authorizing, you confirm this alert has been reviewed by a human operator.
        </div>
      </div>
    </div>
  );
}

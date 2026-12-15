import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  Volume2,
} from 'lucide-react';
import { useCareCue } from '../context/CareCueContext';
import {
  buildSmsUrl,
  buildWhatsAppUrl,
  formatSmsBody,
  isValidE164,
  maskPhoneNumber,
  sendAlertSms,
} from '../services/alertApi';
import { AlertContactsConfig } from '../types/carecue';
import { playUrgentAlertSound } from '../utils/audioAlerts';

export function ContactsForm() {
  const { patientLabel, contacts, setContacts, twilioConfigured } = useCareCue();
  const [formState, setFormState] = useState<AlertContactsConfig>(contacts);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const [testingSms, setTestingSms] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    whatsappUrl?: string;
    smsUrl?: string;
  } | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavedNotice(false);

    const primary = formState.primaryPhone.trim();
    const secondary = formState.secondaryPhone.trim();

    if (!isValidE164(primary)) {
      setFormError('Primary phone number must follow E.164 format with country code (e.g. +919876543210).');
      return;
    }
    if (secondary && !isValidE164(secondary)) {
      setFormError('Optional second contact must also follow E.164 format (e.g. +919876543211).');
      return;
    }

    setContacts({
      ...formState,
      caregiverName: formState.caregiverName.trim() || 'Primary Caregiver',
      primaryPhone: primary,
      secondaryPhone: secondary,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleSendTest = async () => {
    setTestResult(null);
    const primary = formState.primaryPhone.trim();
    if (!isValidE164(primary)) {
      setFormError('Enter a valid E.164 phone number (e.g. +919876543210) before sending a test alert.');
      return;
    }

    setTestingSms(true);
    const resp = await sendAlertSms({
      to: primary,
      secondTo: formState.secondaryPhone.trim() || undefined,
      patient: patientLabel,
      level: 'TEST',
      reason: 'Caregiver SMS verification test',
      confidence: 100,
      isTest: true,
    });
    setTestingSms(false);

    if (resp.ok) {
      setTestResult({
        ok: true,
        message: `Test SMS sent successfully to ${maskPhoneNumber(primary)}.`,
      });
    } else {
      const testBody = formatSmsBody({
        patient: patientLabel,
        level: 'TEST',
        reason: 'Caregiver alert channel test',
        confidence: 100,
      });
      setTestResult({
        ok: false,
        message: resp.error || 'Could not send automated Twilio SMS.',
        whatsappUrl: buildWhatsAppUrl(primary, testBody),
        smsUrl: buildSmsUrl(primary, testBody),
      });
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B2545]">Alert Contacts</h1>
        <p className="mt-0.5 text-xs text-slate-600">
          Register caregiver phone numbers for automatic EMERGENCY SMS alerts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#0B2545]">Registered Caregiver Number</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Saved in localStorage · Displayed masked for privacy
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-1.5 text-right">
              <p className="text-[10px] font-medium text-slate-500">Active Number</p>
              <p className="font-mono text-xs font-semibold text-[#0B2545]">
                {maskPhoneNumber(contacts.primaryPhone)}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div>
              <label htmlFor="cg-name" className="block text-xs font-medium text-[#0B2545]">
                Caregiver Name
              </label>
              <input
                id="cg-name"
                type="text"
                value={formState.caregiverName}
                onChange={(e) => setFormState({ ...formState, caregiverName: e.target.value })}
                placeholder="e.g. Ward Nurse / Family Caregiver"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-2 text-sm text-[#0B2545] focus:border-[#13A89E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cg-phone" className="block text-xs font-medium text-[#0B2545]">
                  Primary Phone (E.164, default +91)
                </label>
                <div className="relative mt-1">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="cg-phone"
                    type="tel"
                    value={formState.primaryPhone}
                    onChange={(e) => setFormState({ ...formState, primaryPhone: e.target.value })}
                    placeholder="+919876543210"
                    className="w-full rounded-lg border border-slate-200 bg-[#F5F8FA] pl-9 pr-3 py-2 font-mono text-sm text-[#0B2545] focus:border-[#13A89E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cg-phone-2" className="block text-xs font-medium text-[#0B2545]">
                  Optional Second Contact (E.164)
                </label>
                <input
                  id="cg-phone-2"
                  type="tel"
                  value={formState.secondaryPhone}
                  onChange={(e) => setFormState({ ...formState, secondaryPhone: e.target.value })}
                  placeholder="+91..."
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-2 font-mono text-sm text-[#0B2545] focus:border-[#13A89E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-[#F5F8FA] p-3 text-xs font-medium text-[#0B2545] cursor-pointer">
              <input
                type="checkbox"
                checked={formState.sendSmsOnEmergency}
                onChange={(e) =>
                  setFormState({ ...formState, sendSmsOnEmergency: e.target.checked })
                }
                className="h-4 w-4 accent-[#13A89E]"
              />
              <span>Send SMS on EMERGENCY</span>
            </label>

            {formError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-[#D64545]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {savedNotice && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-[#2E9E5B]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Caregiver contact settings saved.</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="rounded-lg bg-[#13A89E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0f8f86]"
              >
                Save Contact Settings
              </button>

              <button
                type="button"
                disabled={testingSms}
                onClick={handleSendTest}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B2545] hover:bg-slate-50 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5 text-[#13A89E]" />
                <span>{testingSms ? 'Sending Test…' : 'Send test alert'}</span>
              </button>
            </div>
          </form>

          {testResult && (
            <div
              className={`mt-4 rounded-lg border p-3.5 text-xs ${
                testResult.ok
                  ? 'border-emerald-200 bg-emerald-50 text-[#2E9E5B]'
                  : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
            >
              <p className="font-semibold">
                {testResult.ok ? 'Test Alert Sent' : 'Twilio SMS Fallback Ready'}
              </p>
              <p className="mt-1">{testResult.message}</p>
              {!testResult.ok && testResult.whatsappUrl && testResult.smsUrl && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={testResult.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2E9E5B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#25854c]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Open WhatsApp</span>
                  </a>
                  <a
                    href={testResult.smsUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B2545] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#133866]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Open SMS</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#0B2545]">Cooldown &amp; Sound</h2>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#0B2545]">
                <label htmlFor="contacts-cooldown">Alert Cooldown</label>
                <span className="font-mono tabular-nums">{contacts.cooldownMinutes} min</span>
              </div>
              <select
                id="contacts-cooldown"
                value={contacts.cooldownMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setFormState({ ...formState, cooldownMinutes: val });
                  setContacts({ ...contacts, cooldownMinutes: val });
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-[#F5F8FA] px-3 py-2 text-xs text-[#0B2545]"
              >
                <option value={1}>1 minute</option>
                <option value={2}>2 minutes (Default)</option>
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
              </select>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div>
                <p className="text-xs font-medium text-[#0B2545]">Sound Alert</p>
                <p className="text-[11px] text-slate-500">Chime on EMERGENCY</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => playUrgentAlertSound(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#0B2545] hover:bg-slate-50"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Test</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextVal = !contacts.soundAlertEnabled;
                    setFormState({ ...formState, soundAlertEnabled: nextVal });
                    setContacts({ ...contacts, soundAlertEnabled: nextVal });
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    contacts.soundAlertEnabled
                      ? 'bg-[#13A89E] text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {contacts.soundAlertEnabled ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2 text-xs">
            <h3 className="text-sm font-semibold text-[#0B2545]">SMS Delivery Mode</h3>
            <p className={twilioConfigured ? 'font-medium text-[#2E9E5B]' : 'font-medium text-amber-800'}>
              {twilioConfigured
                ? 'Twilio credentials detected on server — automated SMS ready.'
                : 'Twilio not configured on server — CareCue uses on-screen/sound alerts and one-tap WhatsApp / SMS links.'}
            </p>
            <p className="text-slate-500 leading-relaxed">
              Message format: <span className="font-mono text-[#0B2545]">CareCue EMERGENCY · {patientLabel} · grimace + restless arm · confidence 82%. Please check on the patient. (Assistive alert, not a diagnosis.)</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { CheckCircle2, Mail, Server, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from '../components/WorkspaceShell';

export function AboutPage() {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) {
      showToast('Please complete name, valid email, and message');
      return;
    }
    setSubmitted(true);
    showToast('Inquiry received by GreenTrack 360 forestry team');
  };

  return (
    <WorkspaceShell title="About, Contact & Architecture" breadcrumb="GreenTrack 360 / About & Contact">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* About + Backend & IoT Architecture Note */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#1B5E20] dark:text-[#A3E635]">
              <Shield className="w-5 h-5" />
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                Why GreenTrack 360 Exists
              </h2>
            </div>
            <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4] leading-relaxed">
              Reforestation promises fail when saplings go unmonitored after planting day. GreenTrack 360 pairs native
              polyculture planting with individual Tree Digital Twins, LoRaWAN soil-moisture telemetry, and multi-year
              satellite NDVI canopy checks so individuals, NGOs, and corporate ESG teams can verify real survival.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#1B5E20] dark:text-[#A3E635]">
              <Server className="w-5 h-5" />
              <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">
                Connecting a Real Backend & Live IoT Hardware
              </h2>
            </div>
            <p className="text-sm text-[#4B5B4E] dark:text-[#B0C1B4] leading-relaxed">
              This prototype runs completely client-side via <code className="font-mono text-xs">mockData.json</code> and{' '}
              <code className="font-mono text-xs">localStorage</code>, with a live Express{' '}
              <code className="font-mono text-xs">/api/assistant</code> endpoint for the Gemini Forestry AI.
            </p>
            <ul className="text-xs text-[#4B5B4E] dark:text-[#B0C1B4] space-y-2 list-disc pl-5">
              <li>
                <strong>Database & Auth (Firebase / Node + PostgreSQL):</strong> Replace the{' '}
                <code className="font-mono">localStorage</code> hooks in <code className="font-mono">AppContext.tsx</code> with
                Firestore collections (<code className="font-mono">trees</code>, <code className="font-mono">sites</code>,{' '}
                <code className="font-mono">verificationLogs</code>) or Express REST routes backed by PostgreSQL.
              </li>
              <li>
                <strong>Live IoT Sensor Ingestion:</strong> Connect LoRaWAN gateways (e.g., The Things Network / AWS IoT Core)
                via MQTT webhook into <code className="font-mono">POST /api/iot/ingest</code> to update soil moisture, soil
                temperature, and battery metrics in real time.
              </li>
              <li>
                <strong>Satellite NDVI Passes:</strong> Schedule monthly Sentinel-2 / Planet API jobs to compute site-level
                NDVI rasters and append verified canopy points to <code className="font-mono">ndviTimeline</code>.
              </li>
            </ul>
          </div>
        </div>

        {/* Validated Contact Form */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Mail className="w-5 h-5 text-[#1B5E20] dark:text-[#A3E635]" />
            <h2 className="font-display text-lg font-bold text-[#141F16] dark:text-[#F2F6F3]">Contact Forestry Team</h2>
          </div>

          {submitted ? (
            <div className="p-5 rounded-xl bg-[#1B5E20]/8 dark:bg-[#84CC16]/12 space-y-2">
              <div className="flex items-center gap-2 text-[#16A34A] font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>Message Sent</span>
              </div>
              <p className="text-xs text-[#4B5B4E] dark:text-[#B0C1B4]">
                Thank you, {name}. Our watershed operations desk will reply to {email} within 1 business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                }}
                className="text-xs font-semibold text-[#1B5E20] dark:text-[#A3E635] hover:underline cursor-pointer"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                  Work or Personal Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
                />
              </div>
              <div>
                <label htmlFor="contact-msg" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
                  How can we collaborate?
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="NGO corridor onboarding, corporate ESG offsetting, or sensor deployment..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer min-h-[44px]"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}

export function AuthPage() {
  const { user, signIn, signOut, setRoute } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [organization, setOrganization] = useState(user.organization);
  const [role, setRole] = useState<'Individual Planter' | 'Corporate ESG Lead' | 'NGO Coordinator'>(user.role);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signIn({
      name: name.trim() || 'Ananya Deshmukh',
      email: email.trim() || 'member@greentrack360.org',
      organization: organization.trim() || 'Independent Planter',
      role,
    });
    setRoute('dashboard');
  };

  return (
    <WorkspaceShell title="Account & Profile Settings" breadcrumb="GreenTrack 360 / Account">
      <div className="max-w-lg rounded-2xl border border-[#E2E7DD] dark:border-[#243529] bg-[#FFFFFF] dark:bg-[#121C15] p-6 sm:p-8 space-y-6">
        <div className="inline-flex p-1 rounded-xl bg-[#EEF2EB] dark:bg-[#18251C]">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'login' ? 'bg-white dark:bg-[#121C15] shadow-sm' : 'text-[#5A6B5D]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'signup' ? 'bg-white dark:bg-[#121C15] shadow-sm' : 'text-[#5A6B5D]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-name" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
              Display Name (Printed on Offset Certificates)
            </label>
            <input
              id="auth-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
            />
          </div>

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
            />
          </div>

          <div>
            <label htmlFor="auth-org" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
              Organization / Campus / NGO
            </label>
            <input
              id="auth-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
            />
          </div>

          <div>
            <label htmlFor="auth-role" className="block text-xs font-medium text-[#5A6B5D] dark:text-[#9CB0A1] mb-1">
              Account Role
            </label>
            <select
              id="auth-role"
              value={role}
              onChange={(e) =>
                setRole(e.target.value as 'Individual Planter' | 'Corporate ESG Lead' | 'NGO Coordinator')
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] dark:border-[#2B3F31] bg-[#F7F8F5] dark:bg-[#18251C] text-sm"
            >
              <option value="Individual Planter">Individual Planter</option>
              <option value="Corporate ESG Lead">Corporate ESG Lead</option>
              <option value="NGO Coordinator">NGO Coordinator</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl bg-[#1B5E20] hover:bg-[#144718] text-white dark:bg-[#84CC16] dark:text-[#0B120D] text-xs font-semibold cursor-pointer min-h-[44px]"
            >
              {mode === 'login' ? 'Save & Continue to Dashboard' : 'Create Profile'}
            </button>
            {user.signedIn && (
              <button
                type="button"
                onClick={signOut}
                className="py-3 px-4 rounded-xl border border-[#E2E7DD] dark:border-[#243529] text-xs font-medium cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </form>
      </div>
    </WorkspaceShell>
  );
}

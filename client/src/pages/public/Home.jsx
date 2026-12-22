import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  ArrowRight,
  FileText,
  Upload,
  UserCheck,
  Calendar,
  Search,
  Bell,
  Check,
  Circle,
  Clock,
  Lock,
  Layers,
  Sparkles,
  ClipboardCheck,
  Timer
} from 'lucide-react';
import Button from '../../components/ui/Button';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trackInput, setTrackInput] = useState('');

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (trackInput.trim()) {
      navigate(`/track?id=${encodeURIComponent(trackInput.trim())}`);
    } else {
      navigate('/track');
    }
  };

  const getApplyLink = () => {
    if (!user) return '/register';
    if (user.role === 'applicant') return '/application/new';
    if (user.role === 'officer') return '/officer/applications';
    return '/admin/dashboard';
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="border-b border-border bg-card">
        <div className="grid w-full gap-10 px-4 py-14 sm:px-6 lg:px-8 lg:grid-cols-2 lg:items-center lg:py-20">
          
          {/* Left Hero Content */}
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-info/30 bg-info-soft px-3 py-1 text-xs font-medium text-info">
              <ShieldCheck className="size-3.5" /> Secure digital passport workflow
            </span>

            <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Passport Application Made Simple
            </h1>

            <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
              Apply, upload documents, schedule appointments and track your passport application through one secure digital platform.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={getApplyLink()}>
                <Button size="lg" className="px-8">
                  Apply for Passport <ArrowRight className="size-4" />
                </Button>
              </Link>
              <Link to="/track">
                <Button variant="outline" size="lg" className="px-8">
                  Track Application
                </Button>
              </Link>
            </div>

            {/* Statistics Row */}
            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
              <div>
                <dt className="sr-only">Average processing</dt>
                <dd>
                  <span className="block text-xl font-bold tracking-tight text-foreground">12 days</span>
                  <span className="block text-xs text-muted-foreground">Average processing</span>
                </dd>
              </div>
              <div>
                <dt className="sr-only">Applications this month</dt>
                <dd>
                  <span className="block text-xl font-bold tracking-tight text-foreground">186</span>
                  <span className="block text-xs text-muted-foreground">Applications this month</span>
                </dd>
              </div>
              <div>
                <dt className="sr-only">Verification accuracy</dt>
                <dd>
                  <span className="block text-xl font-bold tracking-tight text-foreground">98%</span>
                  <span className="block text-xs text-muted-foreground">Verification accuracy</span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Hero Preview Card */}
          <div className="min-w-0">
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-elevated overflow-hidden">
              
              {/* Navy Card Header */}
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-navy px-5 py-4 text-navy-foreground">
                <div className="min-w-0">
                  <p className="text-xs opacity-80">Application</p>
                  <p className="truncate font-semibold tracking-wider font-mono">PASP2026001234</p>
                </div>
                <span className="rounded-full bg-navy-foreground/15 px-2.5 py-1 text-xs font-medium text-white">
                  In progress
                </span>
              </div>

              {/* Progress Timeline inside Hero Card */}
              <div className="p-5">
                <ol className="relative">
                  
                  {/* Step 1: Completed */}
                  <li className="relative flex gap-4 pb-6">
                    <span className="absolute top-8 left-[15px] w-0.5 bottom-0 bg-success" aria-hidden="true" />
                    <span className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 border-success bg-success text-success-foreground">
                      <Check className="size-4 stroke-[2.5]" />
                    </span>
                    <div className="min-w-0 pt-1">
                      <p className="font-medium text-sm text-foreground">Application Submitted</p>
                      <p className="text-xs text-muted-foreground">12 Aug 2026</p>
                    </div>
                  </li>

                  {/* Step 2: Completed */}
                  <li className="relative flex gap-4 pb-6">
                    <span className="absolute top-8 left-[15px] w-0.5 bottom-0 bg-success" aria-hidden="true" />
                    <span className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 border-success bg-success text-success-foreground">
                      <Check className="size-4 stroke-[2.5]" />
                    </span>
                    <div className="min-w-0 pt-1">
                      <p className="font-medium text-sm text-foreground">Documents Uploaded</p>
                      <p className="text-xs text-muted-foreground">12 Aug 2026</p>
                    </div>
                  </li>

                  {/* Step 3: Completed */}
                  <li className="relative flex gap-4 pb-6">
                    <span className="absolute top-8 left-[15px] w-0.5 bottom-0 bg-success" aria-hidden="true" />
                    <span className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 border-success bg-success text-success-foreground">
                      <Check className="size-4 stroke-[2.5]" />
                    </span>
                    <div className="min-w-0 pt-1">
                      <p className="font-medium text-sm text-foreground">Documents Verified</p>
                      <p className="text-xs text-muted-foreground">14 Aug 2026</p>
                    </div>
                  </li>

                  {/* Step 4: Current */}
                  <li className="relative flex gap-4 pb-6">
                    <span className="absolute top-8 left-[15px] w-0.5 bottom-0 bg-border" aria-hidden="true" />
                    <span className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 bg-card border-info text-info">
                      <span className="size-2.5 rounded-full bg-info animate-pulse" />
                    </span>
                    <div className="min-w-0 pt-1">
                      <p className="font-medium text-sm text-info flex items-center">
                        Appointment Scheduled
                        <span className="ml-2 rounded-full bg-info-soft px-2 py-0.5 text-[11px] font-semibold text-info">
                          Current
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">25 Aug 2026 — 10:30 AM</p>
                    </div>
                  </li>

                  {/* Step 5: Pending */}
                  <li className="relative flex gap-4 pb-6">
                    <span className="absolute top-8 left-[15px] w-0.5 bottom-0 bg-border" aria-hidden="true" />
                    <span className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 bg-card border-border text-muted-foreground">
                      <Circle className="size-3" />
                    </span>
                    <div className="min-w-0 pt-1">
                      <p className="font-medium text-sm text-muted-foreground">Officer Approval</p>
                      <p className="text-xs text-muted-foreground">Pending</p>
                    </div>
                  </li>

                  {/* Step 6: Pending */}
                  <li className="relative flex gap-4">
                    <span className="z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 bg-card border-border text-muted-foreground">
                      <Circle className="size-3" />
                    </span>
                    <div className="min-w-0 pt-1">
                      <p className="font-medium text-sm text-muted-foreground">Passport Dispatched</p>
                      <p className="text-xs text-muted-foreground">Pending</p>
                    </div>
                  </li>

                </ol>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="border-b border-border bg-background py-16 sm:py-20">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Five clear stages take you from registration to a dispatched passport.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { step: '1', title: 'Register', desc: 'Create your secure applicant account in under a minute.' },
              { step: '2', title: 'Submit Application', desc: 'Fill personal, address and passport details step by step.' },
              { step: '3', title: 'Upload Documents', desc: 'Attach identity, address and date-of-birth proofs.' },
              { step: '4', title: 'Attend Appointment', desc: 'Visit the assigned passport office on your slot.' },
              { step: '5', title: 'Track & Receive', desc: 'Follow every stage until your passport is dispatched.' },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <span className="grid size-8 place-items-center rounded-md bg-navy text-xs font-bold text-navy-foreground">
                  {item.step}
                </span>
                <h3 className="mt-4 text-sm font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features Section */}
      <section className="border-b border-border bg-card py-16 sm:py-20">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Platform Features
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Engineered with modern digital governance standards for end-to-end transparency.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: FileText, title: 'Online Application', desc: 'Guided multi-step form with saved progress and draft persistence.' },
              { icon: Upload, title: 'Secure Document Upload', desc: 'Upload proofs with clear validation, size constraints, and status feedback.' },
              { icon: UserCheck, title: 'Document Verification', desc: 'Officers verify each proof individually with audit-ready decisions.' },
              { icon: Calendar, title: 'Appointment Management', desc: 'Book and manage appointments with database-enforced collision prevention.' },
              { icon: Search, title: 'Application Tracking', desc: 'A live timeline of every workflow stage from submission to dispatch.' },
              { icon: Bell, title: 'Notifications', desc: 'Real-time alerts for verification decisions, appointments, and required actions.' },
            ].map((feature, idx) => (
              <div key={idx} className="rounded-xl border border-border bg-card p-6 shadow-sm transition hover:shadow-md">
                <div className="grid size-10 place-items-center rounded-lg bg-info-soft text-info">
                  <feature.icon className="size-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="border-b border-border bg-background py-16 sm:py-20">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Why Choose Us
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Designed from the ground up for speed, reliability, and ease of use.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Layers, title: 'Simple Process', desc: 'Six clear steps from registration to passport dispatch.' },
              { icon: Lock, title: 'Secure Data', desc: 'Documents and applicant records are strictly guarded within the system.' },
              { icon: ClipboardCheck, title: 'Real-Time Tracking', desc: 'Know exactly which verification queue or stage your file is currently in.' },
              { icon: Timer, title: 'Faster Processing', desc: 'Automated queue routing directly to authorized Passport Officers.' },
              { icon: Sparkles, title: 'Centralized Management', desc: 'Applicants, verification officers, and system admins in one unified portal.' },
              { icon: Clock, title: 'Atomic Slot Booking', desc: 'Zero double-booking risk with compound database constraints on all appointment slots.' },
            ].map((item, idx) => (
              <div key={idx} className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <item.icon className="size-5 text-secondary" />
                <h3 className="mt-3 text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Already applied? Dark Navy Track CTA Banner */}
      <section id="help" className="border-t border-border bg-navy text-navy-foreground">
        <div className="grid w-full gap-6 px-4 py-14 sm:px-6 lg:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-center">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Already applied?</h2>
            <p className="mt-2 max-w-xl text-navy-foreground/80 text-sm sm:text-base">
              Enter your application number to see the current stage of your passport application.
            </p>
          </div>

          <form onSubmit={handleQuickTrack} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="track-app-no" className="sr-only">Application Number</label>
            <input
              id="track-app-no"
              type="text"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder="PAS-2026-000123"
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring uppercase font-mono"
            />
            <Button type="submit" variant="secondary" className="shrink-0 h-9">
              Track Application
            </Button>
          </form>
        </div>
      </section>

      {/* Quick Demo Credentials Callout (Educational Evaluation) */}
      <section className="bg-background py-10 border-t border-border">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="size-4 text-secondary" />
              <h3 className="text-sm font-semibold text-foreground">
                Quick Demo Credentials (Pre-seeded Accounts)
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <div className="p-3.5 rounded-lg border border-border bg-muted/30">
                <span className="font-semibold text-foreground block mb-1">👤 Applicant Account</span>
                <p className="text-muted-foreground font-mono">applicant@passport.dev</p>
                <p className="text-muted-foreground font-mono mt-0.5">Password123!</p>
              </div>
              <div className="p-3.5 rounded-lg border border-border bg-muted/30">
                <span className="font-semibold text-foreground block mb-1">👮 Verification Officer</span>
                <p className="text-muted-foreground font-mono">officer@passport.dev</p>
                <p className="text-muted-foreground font-mono mt-0.5">Password123!</p>
              </div>
              <div className="p-3.5 rounded-lg border border-border bg-muted/30">
                <span className="font-semibold text-foreground block mb-1">👑 Administrator</span>
                <p className="text-muted-foreground font-mono">admin@passport.dev</p>
                <p className="text-muted-foreground font-mono mt-0.5">Password123!</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

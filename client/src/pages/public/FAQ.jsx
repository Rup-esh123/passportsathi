import React, { useState } from 'react';
import { Search, ChevronDown, HelpCircle, PhoneCall, Mail } from 'lucide-react';
import Card from '../../components/ui/Card';

const FAQ = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'How do I apply for a new passport?',
      a: 'First, register for an applicant account on this portal. Navigate to "Apply for Passport" and complete the 6-step guided form covering personal, address, family, and passport booklet details. Once filled, submit the draft and proceed to document uploads.'
    },
    {
      q: 'What documents are required for application?',
      a: 'Standard applications require four primary proofs: 1) Identity Proof (e.g. Aadhaar Card, PAN Card, Voter ID), 2) Address Proof (e.g. Electricity Bill, Rent Agreement), 3) Date of Birth Proof (Birth Certificate or Matriculation Certificate), and 4) A clear passport-size photograph with white background.'
    },
    {
      q: 'How do I schedule an appointment?',
      a: 'After submitting your application and uploading the required proofs, visit the "Appointments" tab. Select your nearest Passport Seva Kendra (PSK) center, choose an available date on the calendar, and pick an open time slot. The system automatically reserves your slot.'
    },
    {
      q: 'How can I track my passport application status?',
      a: 'You can track your application at any time on the "Track Application" page by entering your unique Application ID (e.g. PAS-2026-000101). The live progress timeline reflects officer verification, appointment completion, and dispatch milestones.'
    },
    {
      q: 'What should I do if a document is rejected?',
      a: 'If a verification officer rejects an uploaded document, you will receive an in-app notification with the officer\'s comments. Visit "My Documents" to re-upload a compliant, clear replacement file.'
    },
    {
      q: 'Can two people book the same appointment time slot?',
      a: 'No. The platform utilizes atomic database constraints ensuring that once a time slot is reserved for a center and date, it becomes immediately unavailable to prevent double bookings.'
    }
  ];

  const filteredFaqs = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      
      {/* Help Center Hero */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-info-soft px-3 py-1 text-xs font-medium text-info">
          <HelpCircle className="size-3.5" /> Help Center
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-muted-foreground">
          Find answers to common questions about applications, documents, appointments, and tracking.
        </p>

        {/* Search Box */}
        <div className="pt-2">
          <div className="relative max-w-md mx-auto">
            <Search className="size-4 text-muted-foreground absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g., documents, appointments)..."
              className="flex h-10 w-full rounded-md border border-input bg-card pl-10 pr-4 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        </div>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No questions matched your search query. Try another keyword.
          </div>
        ) : (
          filteredFaqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card shadow-sm overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between p-5 text-left text-sm font-semibold text-foreground hover:bg-muted/40 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-foreground' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-0 text-sm text-muted-foreground leading-relaxed border-t border-border/60 bg-muted/20">
                    <p className="pt-3">{item.a}</p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Support Card */}
      <div className="grid gap-4 sm:grid-cols-2 pt-4">
        <div className="rounded-xl border border-border bg-card p-6 flex items-start gap-4">
          <div className="grid size-10 place-items-center rounded-lg bg-info-soft text-info shrink-0">
            <Mail className="size-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground">Email Inquiries</h4>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Have questions regarding verification policies or complex edge cases?
            </p>
            <span className="text-xs font-semibold text-secondary mt-2 block">
              support@passport.dev
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 flex items-start gap-4">
          <div className="grid size-10 place-items-center rounded-lg bg-success-soft text-success shrink-0">
            <PhoneCall className="size-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground">Toll-Free Helpline</h4>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Available Monday to Friday, 9:00 AM – 5:30 PM for applicant support.
            </p>
            <span className="text-xs font-semibold text-secondary mt-2 block">
              1800-258-1800 (Simulated)
            </span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default FAQ;

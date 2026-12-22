import React from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, FileText, Upload, Calendar, Search, ArrowRight } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const HowItWorks = () => {
  const steps = [
    {
      num: '01',
      title: 'Applicant Registration',
      desc: 'Create an applicant account with your email and phone number. Access your private dashboard in seconds.',
      icon: UserPlus
    },
    {
      num: '02',
      title: 'Multi-Step Application',
      desc: 'Fill out personal, residential address, family, and passport booklet preferences. Save drafts at any point.',
      icon: FileText
    },
    {
      num: '03',
      title: 'Document Uploads',
      desc: 'Securely upload your Proof of Identity, Address Proof, Date of Birth Proof, and compliant passport photograph.',
      icon: Upload
    },
    {
      num: '04',
      title: 'Appointment Booking',
      desc: 'Select your preferred Passport Seva Kendra center, choose an open date, and reserve an available appointment time slot.',
      icon: Calendar
    },
    {
      num: '05',
      title: 'Officer Review & Dispatch',
      desc: 'Assigned verification officers inspect your proofs. Track the live timeline until your passport is approved and dispatched.',
      icon: Search
    }
  ];

  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          How It Works
        </h1>
        <p className="text-sm text-muted-foreground">
          Five straightforward steps take you from initial registration to passport dispatch.
        </p>
      </div>

      {/* Step Cards */}
      <div className="space-y-4">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="rounded-xl border border-border bg-card p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-5 transition hover:shadow-md"
            >
              <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-navy text-navy-foreground font-mono font-bold text-base shadow-sm">
                {step.num}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-secondary" />
                  <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
                </div>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA Card */}
      <div className="rounded-xl border border-border bg-navy p-8 text-center text-navy-foreground shadow-elevated">
        <h3 className="text-xl font-bold">Ready to apply for your passport?</h3>
        <p className="mt-2 text-sm text-navy-foreground/80 max-w-md mx-auto">
          Start your guided application online and submit your proofs in under 10 minutes.
        </p>
        <div className="mt-6 flex justify-center">
          <Link to="/register">
            <Button variant="secondary" size="lg">
              Get Started Now <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;

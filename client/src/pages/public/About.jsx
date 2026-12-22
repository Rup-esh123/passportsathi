import React from 'react';
import { ShieldCheck, Server, Database, Lock, CheckCircle2, Award } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';

const About = () => {
  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-info-soft px-3 py-1 text-xs font-medium text-info">
          <ShieldCheck className="size-3.5" /> Project Overview
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          About Passport Automation System
        </h1>
        <p className="text-sm text-muted-foreground">
          A secure, high-integrity digital governance platform designed for streamlined passport issuance.
        </p>
      </div>

      {/* Main Narrative Card */}
      <Card>
        <CardHeader>
          <CardTitle>System Purpose & Architecture</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            The Passport Automation System (PAS) is engineered as an academic full-stack simulation of modern digital citizen services. It replaces legacy paper-bound processes with a state-machine driven digital workflow connecting citizens, verification officers, and administrators.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 pt-4">
            <div className="rounded-lg border border-border p-4 bg-muted/20">
              <div className="flex items-center gap-2 font-semibold text-foreground mb-1 text-sm">
                <Lock className="size-4 text-secondary" /> Role-Based Access Control
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Strict multi-tier permission matrix isolating Applicant features, Verification Officer actions, and Administrator controls.
              </p>
            </div>

            <div className="rounded-lg border border-border p-4 bg-muted/20">
              <div className="flex items-center gap-2 font-semibold text-foreground mb-1 text-sm">
                <Database className="size-4 text-secondary" /> Concurrency & Atomic Slots
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Compound database indexing guarantees zero double-booking or slot race conditions across multiple applicant requests.
              </p>
            </div>

            <div className="rounded-lg border border-border p-4 bg-muted/20">
              <div className="flex items-center gap-2 font-semibold text-foreground mb-1 text-sm">
                <Server className="size-4 text-secondary" /> State Machine Pipeline
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Deterministic lifecycle progression prevents state skipping, enforcing strict audit logging from submission to dispatch.
              </p>
            </div>

            <div className="rounded-lg border border-border p-4 bg-muted/20">
              <div className="flex items-center gap-2 font-semibold text-foreground mb-1 text-sm">
                <Award className="size-4 text-secondary" /> Document Integrity
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Multi-part upload verification with individual acceptance/rejection statuses and actionable corrective feedback.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-warning/30 bg-warning-soft p-4 text-xs text-warning-foreground">
            <strong>Academic Project Notice:</strong> This platform is an educational prototype developed for simulation purposes. It does not connect to real government passport offices or police databases.
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default About;

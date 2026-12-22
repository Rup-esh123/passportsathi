import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import {
  FileText,
  Calendar,
  Upload,
  Plus,
  ArrowRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  ExternalLink,
  Search
} from 'lucide-react';

const ApplicantDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appRes, apptRes] = await Promise.all([
          API.get('/applications/my'),
          API.get('/appointments/my')
        ]);
        if (appRes.data.success) setApplications(appRes.data.applications);
        if (apptRes.data.success) setAppointments(apptRes.data.appointments);
      } catch (err) {
        console.error('Failed to load applicant dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const latestApp = applications.length > 0 ? applications[0] : null;
  const activeAppointment = appointments.find((a) => a.status === 'SCHEDULED');

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {user?.name || 'Applicant'} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {latestApp?.applicationId
              ? `Application ${latestApp.applicationId} is currently ${latestApp.status.replace(/_/g, ' ').toLowerCase()}.`
              : 'Manage your passport applications, documents, and appointments in one place.'}
          </p>
        </div>

        <Link to="/application/new">
          <Button size="md" className="shrink-0">
            <Plus className="size-4" /> Start New Application
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl border border-border bg-card p-5 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Stat Cards Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Application"
              value={latestApp?.applicationId || (latestApp ? 'Draft' : 'None')}
              hint={latestApp ? 'Active Application' : 'No active file'}
              icon={FileText}
              tone="default"
            />
            <StatCard
              label="Documents"
              value={latestApp?.documentsCount ? `${latestApp.documentsCount}/4` : latestApp ? 'Pending' : '0/4'}
              hint={latestApp ? 'Identity & proofs' : 'Awaiting start'}
              icon={Upload}
              tone={latestApp ? 'warning' : 'default'}
            />
            <StatCard
              label="Appointment"
              value={activeAppointment ? activeAppointment.date : 'Not Booked'}
              hint={activeAppointment ? `${activeAppointment.time} @ ${activeAppointment.center}` : 'Schedule after submit'}
              icon={Calendar}
              tone={activeAppointment ? 'info' : 'default'}
            />
            <StatCard
              label="Current Status"
              value={latestApp?.status ? latestApp.status.replace(/_/g, ' ') : 'No Application'}
              hint="Real-time status"
              icon={ShieldCheck}
              tone={
                latestApp?.status === 'APPROVED' || latestApp?.status === 'DELIVERED'
                  ? 'success'
                  : latestApp?.status === 'REJECTED'
                  ? 'destructive'
                  : 'info'
              }
            />
          </div>

          {/* Main Content Layout */}
          <div className="grid gap-6 lg:grid-cols-3">
            
            {/* Left 2 Columns: Active Application Card */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-foreground">Active Passport Application</h2>
                {latestApp && (
                  <Link to={`/track?id=${latestApp.applicationId || ''}`} className="text-xs font-semibold text-secondary hover:underline flex items-center gap-1">
                    Live Timeline <ExternalLink className="size-3" />
                  </Link>
                )}
              </div>

              {!latestApp ? (
                <EmptyState
                  icon={FileText}
                  title="No Passport Applications Found"
                  description="You haven't initiated a passport application yet. Click below to begin the guided 6-step application process."
                  actionLabel="Apply for Passport"
                  onAction={() => {}}
                >
                  <div className="mt-5">
                    <Link to="/application/new">
                      <Button size="md">
                        <Plus className="size-4" /> Start Application
                      </Button>
                    </Link>
                  </div>
                </EmptyState>
              ) : (
                <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                  
                  {/* Card Header with Navy styling */}
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border bg-navy px-5 py-4 text-navy-foreground">
                    <div className="min-w-0">
                      <span className="text-[11px] uppercase font-mono tracking-wider opacity-80 block">
                        Application Reference
                      </span>
                      <h3 className="text-lg font-bold font-mono tracking-wider truncate">
                        {latestApp.applicationId || 'DRAFT APPLICATION'}
                      </h3>
                    </div>
                    <StatusBadge status={latestApp.status} />
                  </div>

                  {/* Details Grid */}
                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 text-sm">
                      <div>
                        <span className="text-xs text-muted-foreground block">Application Type</span>
                        <p className="font-semibold text-foreground mt-0.5">{latestApp.applicationType} Passport</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Applicant Name</span>
                        <p className="font-semibold text-foreground mt-0.5">
                          {latestApp.personalDetails?.givenName || user?.name} {latestApp.personalDetails?.surname || ''}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Date of Birth</span>
                        <p className="font-semibold text-foreground mt-0.5">
                          {latestApp.personalDetails?.dob ? new Date(latestApp.personalDetails.dob).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">City / State</span>
                        <p className="font-semibold text-foreground mt-0.5">
                          {latestApp.contactDetails?.city ? `${latestApp.contactDetails.city}, ${latestApp.contactDetails.state}` : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Booklet Type</span>
                        <p className="font-semibold text-foreground mt-0.5">
                          {latestApp.passportDetails?.bookletType ? latestApp.passportDetails.bookletType.replace(/_/g, ' ') : '36 Pages'}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Last Updated</span>
                        <p className="font-semibold text-foreground mt-0.5">
                          {new Date(latestApp.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2.5 pt-4 border-t border-border">
                      {latestApp.status === 'DRAFT' && (
                        <Link to={`/application/new?id=${latestApp._id}`}>
                          <Button size="sm">
                            Continue Form <ArrowRight className="size-3.5" />
                          </Button>
                        </Link>
                      )}

                      <Link to={`/documents?appId=${latestApp._id}`}>
                        <Button variant="outline" size="sm">
                          <Upload className="size-3.5" /> Manage Documents
                        </Button>
                      </Link>

                      {['SUBMITTED', 'DOCUMENT_VERIFICATION', 'APPOINTMENT_SCHEDULED'].includes(latestApp.status) && (
                        <Link to={`/appointments?appId=${latestApp._id}`}>
                          <Button variant="outline" size="sm">
                            <Calendar className="size-3.5" /> {activeAppointment ? 'View Appointment' : 'Book Appointment'}
                          </Button>
                        </Link>
                      )}

                      {latestApp.applicationId && (
                        <Link to={`/track?id=${latestApp.applicationId}`}>
                          <Button variant="outline" size="sm">
                            <Search className="size-3.5" /> Live Tracking
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Right Column: Quick Actions & Help Cards */}
            <div className="space-y-6">
              
              {/* Quick Actions Card */}
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <Link
                    to="/application/new"
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-2.5">
                      <FileText className="size-4 text-secondary" />
                      {latestApp?.status === 'DRAFT' ? 'Continue Application' : 'New Application'}
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </Link>

                  <Link
                    to={latestApp ? `/documents?appId=${latestApp._id}` : '/documents'}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-2.5">
                      <Upload className="size-4 text-secondary" />
                      Upload Documents
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </Link>

                  <Link
                    to={latestApp ? `/appointments?appId=${latestApp._id}` : '/appointments'}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-2.5">
                      <Calendar className="size-4 text-secondary" />
                      Book / View Appointment
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </Link>

                  <Link
                    to={latestApp?.applicationId ? `/track?id=${latestApp.applicationId}` : '/track'}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted transition-colors text-sm font-medium text-foreground"
                  >
                    <span className="flex items-center gap-2.5">
                      <Search className="size-4 text-secondary" />
                      Track Status
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </Link>
                </div>
              </div>

              {/* Need Assistance Card */}
              <div className="rounded-xl border border-border bg-muted/30 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1">
                  <ShieldCheck className="size-4 text-secondary" /> Verification Guidelines
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Make sure all uploaded document scans are clear and uncropped. Identity proof must match the legal name entered in your personal details form.
                </p>
                <div className="mt-3">
                  <Link to="/faq" className="text-xs font-semibold text-secondary hover:underline">
                    View Document Requirements →
                  </Link>
                </div>
              </div>

            </div>

          </div>
        </>
      )}

    </div>
  );
};

export default ApplicantDashboard;

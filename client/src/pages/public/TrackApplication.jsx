import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Timeline from '../../components/ui/Timeline';
import Button from '../../components/ui/Button';
import { Search, AlertCircle, FileText, Calendar, Clock, User, ArrowRight } from 'lucide-react';

const STANDARD_STAGES = [
  'SUBMITTED',
  'DOCUMENT_VERIFICATION',
  'APPOINTMENT_SCHEDULED',
  'APPOINTMENT_COMPLETED',
  'BACKGROUND_VERIFICATION',
  'APPROVED',
  'PRINTING',
  'DISPATCHED',
  'DELIVERED'
];

const STAGE_LABELS = {
  SUBMITTED: 'Application Submitted',
  DOCUMENT_VERIFICATION: 'Document Verification',
  APPOINTMENT_SCHEDULED: 'Appointment Scheduled',
  APPOINTMENT_COMPLETED: 'Appointment Completed',
  BACKGROUND_VERIFICATION: 'Background Verification',
  APPROVED: 'Application Approved',
  PRINTING: 'Passport Printing',
  DISPATCHED: 'Passport Dispatched',
  DELIVERED: 'Passport Delivered'
};

const TrackApplication = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialAppId = searchParams.get('id') || '';

  const [applicationId, setApplicationId] = useState(initialAppId);
  const [appData, setAppData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (idToSearch) => {
    const queryId = (idToSearch || applicationId).trim();
    if (!queryId) return;

    setLoading(true);
    setError('');
    setAppData(null);
    setHistory([]);

    try {
      const { data } = await API.get(`/applications/track/${queryId}`);
      if (data.success) {
        setAppData(data.application);
        setHistory(data.timeline || []);
        setSearchParams({ id: queryId });
      }
    } catch (err) {
      setError(err.response?.data?.message || `No passport application found matching "${queryId}"`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialAppId) {
      handleTrack(initialAppId);
    }
  }, [initialAppId]);

  // Build clean progressive timeline combining known stages and real audit logs
  const buildTimelineItems = () => {
    if (!appData) return [];

    const currentStatus = appData.status;
    const currentIndex = STANDARD_STAGES.indexOf(currentStatus);

    // If current status is REJECTED
    if (currentStatus === 'REJECTED') {
      return [
        {
          title: 'Application Submitted',
          date: appData.submittedAt ? new Date(appData.submittedAt).toLocaleDateString() : '',
          status: 'completed'
        },
        {
          title: 'Application Rejected',
          date: new Date(appData.updatedAt).toLocaleDateString(),
          description: 'Application was rejected during verification.',
          status: 'current'
        }
      ];
    }

    return STANDARD_STAGES.slice(0, Math.max(currentIndex + 2, 5)).map((stage, idx) => {
      let status = 'pending';
      let date = '';
      let description = '';

      if (idx < currentIndex) {
        status = 'completed';
      } else if (idx === currentIndex) {
        status = 'current';
      }

      // Check if we have an audit event matching this status
      const historyEvent = history.find((h) => h.status === stage);
      if (historyEvent) {
        date = new Date(historyEvent.timestamp).toLocaleDateString([], {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        description = historyEvent.comment || '';
      } else if (stage === 'SUBMITTED' && appData.submittedAt) {
        date = new Date(appData.submittedAt).toLocaleDateString();
      }

      return {
        title: STAGE_LABELS[stage] || stage,
        date,
        description,
        status
      };
    });
  };

  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      
      {/* Page Title Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Track Passport Application
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your Application ID (e.g. PAS-2026-000101) to view real-time stage progression and verification history.
        </p>
      </div>

      {/* Search Bar Card */}
      <div className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="size-4 text-muted-foreground absolute left-3.5 top-3" />
            <input
              type="text"
              required
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value.toUpperCase())}
              placeholder="e.g. PAS-2026-000101"
              className="flex h-10 w-full rounded-md border border-input bg-card pl-10 pr-3 py-1 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring uppercase font-mono tracking-wider"
            />
          </div>
          <Button type="submit" size="lg" loading={loading} className="shrink-0">
            Track Application
          </Button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive-soft p-4 text-sm text-destructive">
          <AlertCircle className="size-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Active Application Result */}
      {appData && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Main Status Banner Card with Navy Header */}
          <div className="rounded-xl border border-border bg-card shadow-elevated overflow-hidden">
            
            {/* Header */}
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border bg-navy px-6 py-5 text-navy-foreground">
              <div>
                <p className="text-xs text-navy-foreground/80 uppercase font-mono">Passport Application ID</p>
                <p className="text-xl font-bold font-mono tracking-wider mt-0.5">{appData.applicationId}</p>
              </div>
              <StatusBadge status={appData.status} />
            </div>

            {/* Metadata Grid */}
            <div className="p-6 border-b border-border bg-muted/20">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground block">Application Type</span>
                  <p className="font-semibold text-foreground mt-0.5">{appData.applicationType} Passport</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Applicant Name</span>
                  <p className="font-semibold text-foreground mt-0.5">
                    {appData.personalDetails?.givenName || 'N/A'} {appData.personalDetails?.surname || ''}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Submitted On</span>
                  <p className="font-semibold text-foreground mt-0.5">
                    {appData.submittedAt ? new Date(appData.submittedAt).toLocaleDateString() : 'Draft'}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Last Activity</span>
                  <p className="font-semibold text-foreground mt-0.5">
                    {new Date(appData.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Timeline Body */}
            <div className="p-6 sm:p-8">
              <h3 className="text-base font-semibold text-foreground mb-6 flex items-center gap-2">
                <Clock className="size-4.5 text-secondary" /> Application Processing Stages
              </h3>
              <Timeline items={buildTimelineItems()} />
            </div>

          </div>

          {/* Audit History Log */}
          {history.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-foreground mb-4">Detailed Status Audit Trail</h3>
              <div className="space-y-3">
                {history.map((log, index) => (
                  <div key={index} className="flex items-start justify-between gap-4 p-3 rounded-lg border border-border bg-muted/30 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={log.status} />
                        {log.comment && <span className="text-muted-foreground">— {log.comment}</span>}
                      </div>
                    </div>
                    <span className="text-muted-foreground font-mono shrink-0">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Initial Empty Guide */}
      {!appData && !error && !loading && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3 shadow-sm">
          <FileText className="size-10 text-muted-foreground mx-auto" />
          <h3 className="text-base font-semibold text-foreground">Need help finding your application?</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Your Application ID is issued upon submitting your form. You can also view it anytime inside your Applicant Dashboard.
          </p>
          <div className="pt-2">
            <Link to="/login">
              <Button variant="outline" size="sm">
                Sign in to Applicant Dashboard <ArrowRight className="size-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      )}

    </div>
  );
};

export default TrackApplication;

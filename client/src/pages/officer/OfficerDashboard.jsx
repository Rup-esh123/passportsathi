import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Search,
  Eye,
  UserCheck
} from 'lucide-react';

const OfficerDashboard = () => {
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingVerification: 0,
    approvedCount: 0,
    rejectedCount: 0,
    todaysAppointmentsCount: 0
  });
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, appsRes] = await Promise.all([
          API.get('/officer/dashboard-stats'),
          API.get('/officer/applications', { params: { limit: 5 } })
        ]);

        if (statsRes.data.success) {
          setStats(statsRes.data.stats);
        }
        if (appsRes.data.success) {
          setRecentApps(appsRes.data.applications || []);
        }
      } catch (err) {
        console.error('Failed to load officer dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Officer / Dashboard
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            Officer Verification Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor incoming citizen files, audit uploaded proofs, and record decisions.
          </p>
        </div>

        <Link to="/officer/applications">
          <Button size="md" className="shrink-0">
            <FileText className="size-4" /> Open Verification Queue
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
          {/* 4 Stat Metric Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Pending Review"
              value={stats.pendingVerification}
              hint="Requires verification"
              icon={Clock}
              tone="warning"
            />
            <StatCard
              label="Approved Applications"
              value={stats.approvedCount}
              hint="Verified successfully"
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              label="Today's Appointments"
              value={stats.todaysAppointmentsCount}
              hint="PSK scheduled visits"
              icon={Calendar}
              tone="info"
            />
            <StatCard
              label="Total Assigned Files"
              value={stats.totalApplications}
              hint="Lifetime volume"
              icon={FileText}
              tone="default"
            />
          </div>

          {/* Quick Actions & Recent Queue Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Recent Submissions in Queue</h2>
              <Link to="/officer/applications" className="text-xs font-semibold text-secondary hover:underline flex items-center gap-1">
                View All Queue <ArrowRight className="size-3" />
              </Link>
            </div>

            {recentApps.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No Pending Applications"
                description="There are currently no new passport submissions in your verification queue."
              />
            ) : (
              <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                      <tr>
                        <th className="px-5 py-3">Application ID</th>
                        <th className="px-5 py-3">Applicant</th>
                        <th className="px-5 py-3">Type</th>
                        <th className="px-5 py-3">Submitted</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {recentApps.map((app) => (
                        <tr key={app._id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-5 py-4 font-mono font-bold text-foreground">
                            {app.applicationId || 'Draft'}
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-medium text-foreground block">
                              {app.personalDetails?.givenName || 'Applicant'} {app.personalDetails?.surname || ''}
                            </span>
                            <span className="text-xs text-muted-foreground block">
                              {app.contactDetails?.email || ''}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-xs font-semibold text-muted-foreground">
                            {app.applicationType}
                          </td>
                          <td className="px-5 py-4 text-xs text-muted-foreground font-mono">
                            {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-5 py-4">
                            <StatusBadge status={app.status} />
                          </td>
                          <td className="px-5 py-4 text-right">
                            <Link to={`/officer/applications/${app._id}`}>
                              <Button variant="outline" size="sm">
                                Review <Eye className="size-3.5 ml-1" />
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card Layout */}
                <div className="md:hidden divide-y divide-border">
                  {recentApps.map((app) => (
                    <div key={app._id} className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-foreground text-sm">
                          {app.applicationId || 'Draft'}
                        </span>
                        <StatusBadge status={app.status} />
                      </div>
                      <div className="text-xs space-y-1">
                        <p className="font-semibold text-foreground">
                          {app.personalDetails?.givenName} {app.personalDetails?.surname}
                        </p>
                        <p className="text-muted-foreground">Type: {app.applicationType} Passport</p>
                        <p className="text-muted-foreground">
                          Submitted: {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      <div className="pt-2">
                        <Link to={`/officer/applications/${app._id}`}>
                          <Button variant="outline" size="sm" className="w-full justify-center">
                            Review Application <Eye className="size-3.5 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}
          </div>

        </>
      )}

    </div>
  );
};

export default OfficerDashboard;

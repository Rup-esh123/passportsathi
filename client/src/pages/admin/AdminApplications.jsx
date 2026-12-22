import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import { FileText, Search, Filter, Eye, RefreshCw } from 'lucide-react';

const AdminApplications = () => {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/applications', {
        params: { status: statusFilter, search }
      });
      if (data.success) {
        setApplications(data.applications || []);
      }
    } catch (err) {
      console.error('Failed to load master applications list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Admin / Applications
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            Master Passport Applications Audit
          </h1>
          <p className="text-sm text-muted-foreground">
            System-wide registry of all citizen applications submitted across India centers.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchApplications}
          loading={loading}
          className="shrink-0"
        >
          <RefreshCw className="size-3.5" /> Refresh Registry
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        
        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchApplications();
          }}
          className="relative flex-1 max-w-md"
        >
          <Search className="size-4 text-muted-foreground absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Application ID or Applicant Name..."
            className="flex h-9 w-full rounded-md border border-input bg-card pl-9 pr-3 py-1 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </form>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium text-foreground whitespace-nowrap">Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex h-9 rounded-md border border-input bg-card px-3 py-1 text-xs text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">DRAFT</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="DOCUMENT_VERIFICATION">DOCUMENT_VERIFICATION</option>
            <option value="APPOINTMENT_SCHEDULED">APPOINTMENT_SCHEDULED</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="PRINTING">PRINTING</option>
            <option value="DISPATCHED">DISPATCHED</option>
            <option value="DELIVERED">DELIVERED</option>
          </select>
        </div>

      </div>

      {/* Applications Table */}
      {loading ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
          Loading master applications...
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No Applications Recorded"
          description="No citizen applications matched the selected criteria."
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                <tr>
                  <th className="px-5 py-3">Application ID</th>
                  <th className="px-5 py-3">Applicant Name</th>
                  <th className="px-5 py-3">Passport Type</th>
                  <th className="px-5 py-3">Submission Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-foreground">
                      {app.applicationId || 'DRAFT'}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-foreground block">
                        {app.personalDetails?.givenName || app.userId?.name || 'Applicant'} {app.personalDetails?.surname || ''}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">
                        {app.contactDetails?.email || app.userId?.email || 'N/A'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-muted-foreground">
                      {app.applicationType}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground font-mono">
                      {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'Draft'}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link to={`/officer/applications/${app._id}`}>
                        <Button variant="outline" size="sm">
                          Inspect <Eye className="size-3.5 ml-1" />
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
            {applications.map((app) => (
              <div key={app._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-foreground text-sm">
                    {app.applicationId || 'DRAFT'}
                  </span>
                  <StatusBadge status={app.status} />
                </div>
                <div className="text-xs space-y-1 text-muted-foreground">
                  <p className="font-semibold text-foreground">
                    {app.personalDetails?.givenName || app.userId?.name} {app.personalDetails?.surname}
                  </p>
                  <p>{app.contactDetails?.email || app.userId?.email}</p>
                  <p>Type: {app.applicationType} Passport</p>
                  <p>Date: {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'Draft'}</p>
                </div>
                <div className="pt-2">
                  <Link to={`/officer/applications/${app._id}`}>
                    <Button variant="outline" size="sm" className="w-full justify-center">
                      Inspect Application <Eye className="size-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
};

export default AdminApplications;

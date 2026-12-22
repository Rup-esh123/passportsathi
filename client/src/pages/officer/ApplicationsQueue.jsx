import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import { Search, Filter, Eye, FileText, ArrowRight, RefreshCw } from 'lucide-react';

const ApplicationsQueue = () => {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/officer/applications', {
        params: { status: statusFilter, search }
      });
      if (data.success) {
        setApplications(data.applications || []);
      }
    } catch (err) {
      console.error('Failed to fetch applications queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchQueue();
  };

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Officer / Applications
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            Passport Verification Queue
          </h1>
          <p className="text-sm text-muted-foreground">
            Search, filter, and audit citizen passport files assigned for verification.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchQueue}
          loading={loading}
          className="shrink-0"
        >
          <RefreshCw className="size-3.5" /> Refresh Queue
        </Button>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="size-4 text-muted-foreground absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Application ID or Name..."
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
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="DOCUMENT_VERIFICATION">DOCUMENT_VERIFICATION</option>
            <option value="APPOINTMENT_SCHEDULED">APPOINTMENT_SCHEDULED</option>
            <option value="APPOINTMENT_COMPLETED">APPOINTMENT_COMPLETED</option>
            <option value="BACKGROUND_VERIFICATION">BACKGROUND_VERIFICATION</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="PRINTING">PRINTING</option>
            <option value="DISPATCHED">DISPATCHED</option>
            <option value="DELIVERED">DELIVERED</option>
          </select>
        </div>

      </div>

      {/* Queue Table */}
      {loading ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
          Loading verification queue...
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No Applications Found"
          description="No citizen applications matched the selected filter or search keyword."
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
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Submission Date</th>
                  <th className="px-5 py-3">Workflow Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-foreground">
                      {app.applicationId || 'Draft'}
                    </td>
                    <td className="px-5 py-4 font-medium text-foreground">
                      {app.personalDetails?.givenName || 'N/A'} {app.personalDetails?.surname || ''}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">
                      <div>{app.contactDetails?.email || 'N/A'}</div>
                      <div className="font-mono mt-0.5">{app.contactDetails?.phone || ''}</div>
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
            {applications.map((app) => (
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
                  <p className="text-muted-foreground">{app.contactDetails?.email}</p>
                  <p className="text-muted-foreground">Type: {app.applicationType} Passport</p>
                  <p className="text-muted-foreground">
                    Submitted: {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'Draft'}
                  </p>
                </div>
                <div className="pt-2">
                  <Link to={`/officer/applications/${app._id}`}>
                    <Button variant="outline" size="sm" className="w-full justify-center">
                      Open Review Screen <Eye className="size-3.5 ml-1" />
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

export default ApplicationsQueue;

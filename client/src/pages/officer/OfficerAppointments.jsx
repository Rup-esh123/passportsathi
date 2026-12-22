import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import { Calendar, MapPin, Clock, Eye, User, Phone, Mail, Filter, RefreshCw } from 'lucide-react';

const OfficerAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [center, setCenter] = useState('ALL');
  const [filterDate, setFilterDate] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/appointments/all', {
        params: { center, date: filterDate }
      });
      if (data.success) {
        setAppointments(data.appointments || []);
      }
    } catch (err) {
      console.error('Failed to fetch officer appointments queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [center, filterDate]);

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Officer / Appointments
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            Passport Office Appointments Schedule
          </h1>
          <p className="text-sm text-muted-foreground">
            View scheduled applicant visits for in-person document review and biometric capture.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchAppointments}
          loading={loading}
          className="shrink-0"
        >
          <RefreshCw className="size-3.5" /> Refresh Schedule
        </Button>
      </div>

      {/* Filter Card */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        
        {/* Center Select */}
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <MapPin className="size-4 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium text-foreground whitespace-nowrap">PSK Center:</span>
          <select
            value={center}
            onChange={(e) => setCenter(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-xs text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="ALL">All Passport Seva Kendras</option>
            <option value="Passport Seva Kendra - Metro Central">Passport Seva Kendra - Metro Central</option>
            <option value="Passport Seva Kendra - City West">Passport Seva Kendra - City West</option>
            <option value="Passport Seva Kendra - Subregional East">Passport Seva Kendra - Subregional East</option>
          </select>
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-2">
          <Calendar className="size-4 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium text-foreground whitespace-nowrap">Filter Date:</span>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="flex h-9 rounded-md border border-input bg-card px-3 py-1 text-xs text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          {filterDate && (
            <button
              type="button"
              onClick={() => setFilterDate('')}
              className="text-xs text-secondary hover:underline ml-1 font-medium"
            >
              Clear
            </button>
          )}
        </div>

      </div>

      {/* Appointments List / Grid */}
      {loading ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
          Loading appointments schedule...
        </div>
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No Scheduled Appointments Found"
          description="There are no appointments matching the selected center and date criteria."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {appointments.map((appt) => (
            <div
              key={appt._id}
              className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4 transition hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm text-foreground truncate">{appt.center}</h4>
                  <p className="text-xs font-mono font-bold text-secondary mt-0.5">
                    {appt.applicationId?.applicationId || 'Draft'}
                  </p>
                </div>
                <StatusBadge status={appt.status} />
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-foreground font-medium">
                  <User className="size-3.5 text-muted-foreground" />
                  <span>{appt.userId?.name || 'Applicant'}</span>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="size-3.5 text-muted-foreground" />
                  <span>Date: {appt.date}</span>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="size-3.5 text-muted-foreground" />
                  <span>Slot Time: {appt.time}</span>
                </div>

                {appt.userId?.email && (
                  <div className="flex items-center gap-2 text-muted-foreground truncate">
                    <Mail className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">{appt.userId.email}</span>
                  </div>
                )}
              </div>

              {appt.applicationId?._id && (
                <div className="pt-2 border-t border-border">
                  <Link to={`/officer/applications/${appt.applicationId._id}`}>
                    <Button variant="outline" size="sm" className="w-full justify-center">
                      Review Applicant File <Eye className="size-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default OfficerAppointments;

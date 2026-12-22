import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Select } from '../../components/ui/Input';
import StatusBadge from '../../components/StatusBadge';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  CalendarCheck
} from 'lucide-react';

const AppointmentBooking = () => {
  const [searchParams] = useSearchParams();
  const initialAppId = searchParams.get('appId');

  const navigate = useNavigate();
  const [appId, setAppId] = useState(initialAppId || '');
  const [existingAppointment, setExistingAppointment] = useState(null);
  const [centers, setCenters] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState('');
  const [selectedDate, setSelectedDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0] // Default tomorrow
  );
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Initial load: fetch user applications & appointments
  useEffect(() => {
    const init = async () => {
      try {
        const [appRes, apptRes] = await Promise.all([
          API.get('/applications/my'),
          API.get('/appointments/my')
        ]);

        if (apptRes.data.success && apptRes.data.appointments?.length > 0) {
          const active = apptRes.data.appointments.find((a) => a.status === 'SCHEDULED');
          if (active) setExistingAppointment(active);
        }

        if (!appId && appRes.data.success && appRes.data.applications?.length > 0) {
          setAppId(appRes.data.applications[0]._id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [appId]);

  // Fetch slots whenever center or date changes
  const fetchSlots = async () => {
    try {
      const { data } = await API.get('/appointments/centers', {
        params: { center: selectedCenter, date: selectedDate }
      });
      if (data.success) {
        setCenters(data.centers || []);
        if (!selectedCenter && data.centers?.length > 0) {
          setSelectedCenter(data.centers[0].name);
        }
        setSlots(data.slots || []);
      }
    } catch (err) {
      console.error('Failed to fetch appointment centers and slots:', err);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, [selectedCenter, selectedDate]);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setError('Please select an available time slot.');
      return;
    }

    setBooking(true);
    setError('');
    setSuccess('');

    try {
      const { data } = await API.post('/appointments/book', {
        applicationId: appId,
        center: selectedCenter,
        date: selectedDate,
        time: selectedSlot
      });

      if (data.success) {
        setSuccess(`Appointment confirmed for ${selectedDate} at ${selectedSlot}!`);
        setExistingAppointment(data.appointment);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to book appointment slot. It may have just been reserved.'
      );
      fetchSlots(); // Refresh slots on conflict
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full px-4 py-12 text-center text-sm text-muted-foreground">
        Loading appointment scheduling...
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Page Header */}
      <div className="text-center max-w-lg mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-info-soft px-3 py-1 text-xs font-medium text-info">
          <CalendarCheck className="size-3.5" /> Passport Seva Kendra
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Schedule Verification Appointment
        </h1>
        <p className="text-sm text-muted-foreground">
          Select an authorized Passport Office and choose an open slot for document verification.
        </p>
      </div>

      {/* Existing Confirmed Appointment Card */}
      {existingAppointment && (
        <div className="rounded-xl border border-border bg-card shadow-elevated overflow-hidden animate-in fade-in">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border bg-navy px-6 py-4 text-navy-foreground">
            <div>
              <p className="text-xs text-navy-foreground/80 uppercase font-mono">Confirmed Slot</p>
              <h3 className="text-base font-semibold">Scheduled Appointment Slip</h3>
            </div>
            <StatusBadge status={existingAppointment.status} />
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="p-3 rounded-lg border border-border bg-muted/20">
                <span className="text-xs text-muted-foreground block flex items-center gap-1">
                  <MapPin className="size-3 text-secondary" /> Passport Center
                </span>
                <p className="font-semibold text-foreground mt-1">{existingAppointment.center}</p>
              </div>

              <div className="p-3 rounded-lg border border-border bg-muted/20">
                <span className="text-xs text-muted-foreground block flex items-center gap-1">
                  <Calendar className="size-3 text-secondary" /> Appointment Date
                </span>
                <p className="font-semibold text-foreground mt-1">{existingAppointment.date}</p>
              </div>

              <div className="p-3 rounded-lg border border-border bg-muted/20">
                <span className="text-xs text-muted-foreground block flex items-center gap-1">
                  <Clock className="size-3 text-secondary" /> Time Slot
                </span>
                <p className="font-semibold text-foreground mt-1">{existingAppointment.time}</p>
              </div>
            </div>

            <div className="rounded-lg border border-info/30 bg-info-soft p-4 text-xs text-info leading-relaxed">
              <strong>Instructions:</strong> Please arrive 15 minutes before your scheduled time slot. Carry your original physical documents (Aadhaar, DOB proof, and address proof) along with printed copies.
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Link to="/dashboard">
                <Button variant="outline" size="sm">
                  Return to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Booking Form (if no existing appointment or re-scheduling) */}
      {!existingAppointment && (
        <Card>
          <CardHeader>
            <CardTitle>Select Center, Date & Available Slot</CardTitle>
            <CardDescription>
              Appointments are reserved atomically. Only unreserved slots are shown.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            
            {/* Feedback Alerts */}
            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive-soft p-3.5 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success-soft p-3.5 text-xs text-success">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleBookAppointment} className="space-y-5">
              
              {/* Center & Date Inputs */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Passport Office Center"
                  required
                  value={selectedCenter}
                  onChange={(e) => setSelectedCenter(e.target.value)}
                >
                  {centers.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} — {c.city}
                    </option>
                  ))}
                </Select>

                <div>
                  <label htmlFor="appt-date" className="block text-sm font-medium text-foreground mb-1.5">
                    Select Date <span className="text-destructive">*</span>
                  </label>
                  <input
                    id="appt-date"
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>
              </div>

              {/* Time Slots Selection */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Available Time Slots <span className="text-destructive">*</span>
                </label>

                {slots.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                    No open slots found for this date. Please pick another date or center.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {slots.map((slot) => {
                      const isSelected = selectedSlot === slot.time;
                      const isAvailable = slot.isAvailable;

                      return (
                        <button
                          type="button"
                          key={slot.time}
                          disabled={!isAvailable}
                          onClick={() => setSelectedSlot(slot.time)}
                          className={`flex flex-col items-center justify-center p-3 rounded-lg border text-xs font-medium transition-all ${
                            !isAvailable
                              ? 'border-border bg-muted/40 text-muted-foreground/50 cursor-not-allowed opacity-60'
                              : isSelected
                              ? 'border-secondary bg-secondary text-white shadow-sm font-semibold'
                              : 'border-border bg-card text-foreground hover:bg-muted/50 hover:border-border'
                          }`}
                        >
                          <span className="font-mono text-sm">{slot.time}</span>
                          <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-white/90' : isAvailable ? 'text-success font-semibold' : 'text-muted-foreground'}`}>
                            {isAvailable ? 'Available' : 'Booked'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Submission Button */}
              <div className="pt-4 border-t border-border flex items-center justify-between">
                <Link to="/dashboard">
                  <Button variant="outline" size="md">
                    Back to Dashboard
                  </Button>
                </Link>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={booking}
                  disabled={!selectedSlot}
                >
                  Confirm Appointment <ArrowRight className="size-4" />
                </Button>
              </div>

            </form>

          </CardContent>
        </Card>
      )}

    </div>
  );
};

export default AppointmentBooking;

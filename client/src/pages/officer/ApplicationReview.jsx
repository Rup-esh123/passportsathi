import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import Timeline from '../../components/ui/Timeline';
import {
  FileText,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  User,
  MapPin,
  Briefcase,
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  AlertCircle,
  MessageSquare,
  Check,
  X
} from 'lucide-react';

const ApplicationReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [appointment, setAppointment] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Status Action Modal/Card State
  const [selectedStatus, setSelectedStatus] = useState('');
  const [statusComment, setStatusComment] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Per-Document verification comment & action states
  const [docComments, setDocComments] = useState({});
  const [docUpdating, setDocUpdating] = useState(null);

  const fetchApplicationDetails = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/applications/${id}`);
      if (data.success) {
        setApplication(data.application);
        setDocuments(data.documents || []);
        setAppointment(data.appointment);
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load application details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  const handleVerifyDocument = async (docId, status) => {
    const comment = docComments[docId] || '';
    setDocUpdating(docId);
    setError('');
    setSuccess('');

    try {
      const { data } = await API.patch(`/documents/${docId}/verify`, { status, comment });
      if (data.success) {
        setSuccess(`Document marked as ${status}.`);
        await fetchApplicationDetails();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update document status.');
    } finally {
      setDocUpdating(null);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedStatus) {
      setError('Please select a target workflow status.');
      return;
    }

    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const { data } = await API.patch(`/officer/applications/${id}/status`, {
        status: selectedStatus,
        comment: statusComment
      });
      if (data.success) {
        setSuccess(`Workflow status updated to ${selectedStatus}!`);
        setSelectedStatus('');
        setStatusComment('');
        await fetchApplicationDetails();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full px-4 py-12 text-center text-sm text-muted-foreground">
        Loading applicant case file...
      </div>
    );
  }

  if (!application) {
    return (
      <div className="w-full px-4 py-12 text-center space-y-4">
        <p className="text-sm text-destructive font-semibold">Application case not found.</p>
        <Link to="/officer/applications">
          <Button variant="outline" size="sm">
            <ArrowLeft className="size-4" /> Back to Queue
          </Button>
        </Link>
      </div>
    );
  }

  const p = application.personalDetails || {};
  const c = application.contactDetails || {};
  const f = application.familyDetails || {};
  const e = application.employmentDetails || {};
  const pass = application.passportDetails || {};

  const workflowStatuses = [
    { value: 'DOCUMENT_VERIFICATION', label: '1. Document Verification' },
    { value: 'APPOINTMENT_COMPLETED', label: '2. Appointment Completed' },
    { value: 'BACKGROUND_VERIFICATION', label: '3. Background Verification' },
    { value: 'APPROVED', label: '4. Application Approved' },
    { value: 'REJECTED', label: '5. Application Rejected' },
    { value: 'PRINTING', label: '6. Passport Printing' },
    { value: 'DISPATCHED', label: '7. Passport Dispatched' },
    { value: 'DELIVERED', label: '8. Passport Delivered' }
  ];

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-border">
        <div>
          <Link
            to="/officer/applications"
            className="text-xs font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1 mb-1 transition-colors"
          >
            <ArrowLeft className="size-3.5" /> Back to Applications Queue
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground font-mono">
              {application.applicationId || 'Draft'}
            </h1>
            <StatusBadge status={application.status} />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Applicant: {p.givenName} {p.surname} • Type: {application.applicationType} Passport
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/track?id=${application.applicationId}`}>
            <Button variant="outline" size="sm">
              <ExternalLink className="size-3.5" /> Public Tracking View
            </Button>
          </Link>
        </div>
      </div>

      {/* Global Alerts */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive-soft p-4 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success-soft p-4 text-sm text-success">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* 2-Column Split Workspace */}
      <div className="grid gap-8 lg:grid-cols-3">
        
        {/* Left 2 Columns: Applicant Data & Document Audits */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Personal & Address Data Card */}
          <Card>
            <CardHeader>
              <CardTitle>1. Applicant Identification & Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground block">Full Legal Name</span>
                  <p className="font-semibold text-foreground mt-0.5">{p.givenName} {p.surname}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Date of Birth</span>
                  <p className="font-semibold text-foreground mt-0.5">
                    {p.dob ? new Date(p.dob).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Gender / Marital</span>
                  <p className="font-semibold text-foreground mt-0.5">{p.gender} / {p.maritalStatus}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Place of Birth</span>
                  <p className="font-semibold text-foreground mt-0.5">{p.placeOfBirth || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Aadhaar Number</span>
                  <p className="font-semibold font-mono text-foreground mt-0.5">{p.aadharNumber || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Phone</span>
                  <p className="font-semibold text-foreground mt-0.5">{c.phone || 'N/A'}</p>
                </div>
                <div className="sm:col-span-3">
                  <span className="text-muted-foreground block">Residential Address</span>
                  <p className="font-semibold text-foreground mt-0.5">
                    {c.street}, {c.city}, {c.state} — {c.pincode}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Family, Employment & Passport Booklet Details */}
          <Card>
            <CardHeader>
              <CardTitle>2. Family & Passport Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground block">Father's Name</span>
                  <p className="font-semibold text-foreground mt-0.5">{f.fatherName || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Mother's Name</span>
                  <p className="font-semibold text-foreground mt-0.5">{f.motherName || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Spouse's Name</span>
                  <p className="font-semibold text-foreground mt-0.5">{f.spouseName || 'None'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Employment</span>
                  <p className="font-semibold text-foreground mt-0.5">{e.employmentType} ({e.organization || 'N/A'})</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Booklet Size</span>
                  <p className="font-semibold text-foreground mt-0.5">{pass.bookletType?.replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground block">Validity</span>
                  <p className="font-semibold text-foreground mt-0.5">{pass.validityType?.replace(/_/g, ' ')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Document Verification Checklist */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>3. Document Verification Checklist</CardTitle>
                  <CardDescription>
                    Inspect uploaded proofs individually. Mark as Verified or Rejected with comments.
                  </CardDescription>
                </div>
                <span className="rounded-full bg-info-soft px-2.5 py-1 text-xs font-semibold text-info">
                  {documents.length} Uploaded
                </span>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {documents.length === 0 ? (
                <div className="p-6 rounded-lg border border-dashed border-border text-center text-xs text-muted-foreground">
                  No documents uploaded by applicant yet.
                </div>
              ) : (
                documents.map((doc) => {
                  const isUpdatingThis = docUpdating === doc._id;

                  return (
                    <div
                      key={doc._id}
                      className="rounded-xl border border-border p-4 bg-muted/20 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <FileText className="size-4 text-secondary shrink-0" />
                          <span className="font-semibold text-foreground text-sm">
                            {doc.documentType.replace(/_/g, ' ')}
                          </span>
                          <StatusBadge status={doc.status} />
                        </div>

                        <a
                          href={`${(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')}/api/v1/documents/${doc._id}/view?token=${localStorage.getItem('token') || ''}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                        >
                          <Eye className="size-3.5" /> View / Download Document
                        </a>
                      </div>

                      <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-4">
                        <span>Filename: {doc.fileName || 'file'}</span>
                        <span>Uploaded: {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'Recently'}</span>
                      </div>

                      {/* Decision Controls */}
                      <div className="pt-2 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input
                          type="text"
                          value={docComments[doc._id] !== undefined ? docComments[doc._id] : (doc.verificationComment || '')}
                          onChange={(e) =>
                            setDocComments({ ...docComments, [doc._id]: e.target.value })
                          }
                          placeholder="Verification note (e.g. valid Aadhaar, or blurry photocopy)..."
                          className="flex h-8 flex-1 rounded-md border border-input bg-card px-3 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        />

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isUpdatingThis}
                            onClick={() => handleVerifyDocument(doc._id, 'VERIFIED')}
                            className="inline-flex items-center gap-1 rounded-md bg-success px-3 py-1 text-xs font-medium text-white shadow-sm hover:bg-success/90 transition-colors disabled:opacity-50"
                          >
                            <Check className="size-3.5" /> Accept
                          </button>
                          <button
                            type="button"
                            disabled={isUpdatingThis}
                            onClick={() => handleVerifyDocument(doc._id, 'REJECTED')}
                            className="inline-flex items-center gap-1 rounded-md bg-destructive px-3 py-1 text-xs font-medium text-white shadow-sm hover:bg-destructive/90 transition-colors disabled:opacity-50"
                          >
                            <X className="size-3.5" /> Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

        </div>

        {/* Right Column: Workflow Action & Timeline */}
        <div className="space-y-6">
          
          {/* Status Decision Card */}
          <Card>
            <CardHeader>
              <CardTitle>Workflow Decision Transition</CardTitle>
              <CardDescription>
                Advance application state machine. Changes reflect instantly on applicant tracking.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div>
                  <label htmlFor="target-status" className="block text-xs font-medium text-foreground mb-1.5">
                    Target Application Status
                  </label>
                  <select
                    id="target-status"
                    required
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-xs text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">-- Choose New Status --</option>
                    {workflowStatuses.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="status-comment" className="block text-xs font-medium text-foreground mb-1.5">
                    Decision Audit Comment
                  </label>
                  <textarea
                    id="status-comment"
                    rows={3}
                    value={statusComment}
                    onChange={(e) => setStatusComment(e.target.value)}
                    placeholder="Enter audit rationale for this workflow transition..."
                    className="flex w-full rounded-md border border-input bg-card p-2.5 text-xs text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={updating}
                  className="w-full"
                >
                  Record Decision & Update State
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Appointment Information Card (if booked) */}
          {appointment && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Scheduled Appointment</CardTitle>
                  <StatusBadge status={appointment.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Office Center:</span>
                  <span className="font-semibold text-foreground">{appointment.center}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-border">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-semibold text-foreground">{appointment.date}</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-muted-foreground">Time Slot:</span>
                  <span className="font-semibold text-foreground">{appointment.time}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Processing Audit Trail */}
          <Card>
            <CardHeader>
              <CardTitle>Audit History Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <p className="text-xs text-muted-foreground">No prior status updates logged.</p>
              ) : (
                <div className="space-y-3">
                  {history.map((h, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-lg border border-border bg-muted/20 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <StatusBadge status={h.status} />
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {new Date(h.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {h.comment && (
                        <p className="text-muted-foreground mt-1">{h.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

        </div>

      </div>

    </div>
  );
};

export default ApplicationReview;

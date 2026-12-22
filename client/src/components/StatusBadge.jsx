import React from 'react';

const statusConfig = {
  DRAFT: { label: 'Draft', bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-border' },
  SUBMITTED: { label: 'Submitted', bg: 'bg-info-soft', text: 'text-info', border: 'border-info/30' },
  DOCUMENT_VERIFICATION: { label: 'Doc Verification', bg: 'bg-warning-soft', text: 'text-warning', border: 'border-warning/30' },
  APPOINTMENT_SCHEDULED: { label: 'Appt Scheduled', bg: 'bg-info-soft', text: 'text-info', border: 'border-info/30' },
  APPOINTMENT_COMPLETED: { label: 'Appt Completed', bg: 'bg-info-soft', text: 'text-info', border: 'border-info/30' },
  BACKGROUND_VERIFICATION: { label: 'Background Check', bg: 'bg-warning-soft', text: 'text-warning', border: 'border-warning/30' },
  APPROVED: { label: 'Approved', bg: 'bg-success-soft', text: 'text-success', border: 'border-success/30' },
  REJECTED: { label: 'Rejected', bg: 'bg-destructive-soft', text: 'text-destructive', border: 'border-destructive/30' },
  PRINTING: { label: 'Printing', bg: 'bg-info-soft', text: 'text-info', border: 'border-info/30' },
  DISPATCHED: { label: 'Dispatched', bg: 'bg-success-soft', text: 'text-success', border: 'border-success/30' },
  DELIVERED: { label: 'Delivered', bg: 'bg-success-soft', text: 'text-success', border: 'border-success/30' }
};

export const StatusBadge = ({ status, className = '' }) => {
  const config = statusConfig[status] || {
    label: status ? status.replace(/_/g, ' ') : 'Unknown',
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    border: 'border-border'
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${config.bg} ${config.text} ${config.border} ${className}`}>
      <span className="size-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {config.label}
    </span>
  );
};

export default StatusBadge;

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Settings as SettingsIcon, Lock, Bell, Moon, Sun, Shield, CheckCircle2 } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [appointmentReminders, setAppointmentReminders] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div className="pb-2 border-b border-border">
        <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
          Account Preferences
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
          Account Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage system notification preferences, security protocols, and session parameters.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success-soft p-4 text-sm text-success animate-in fade-in">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>Settings and communication preferences updated successfully!</span>
        </div>
      )}

      {/* Security Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="size-4.5 text-secondary" />
            <div>
              <CardTitle>Security & Authentication</CardTitle>
              <CardDescription>Configure credentials and authentication mechanisms.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <span className="text-muted-foreground block">Authentication Protocol</span>
              <span className="font-semibold text-foreground mt-0.5 block">JWT (Bearer Authorization)</span>
            </div>
            <div className="p-3 rounded-lg border border-border bg-muted/20">
              <span className="text-muted-foreground block">Session Status</span>
              <span className="font-semibold text-success mt-0.5 block flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-success" /> Active Session
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications Preferences */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="size-4.5 text-secondary" />
            <div>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Select which real-time application events trigger alerts.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSavePreferences} className="space-y-4">
            <div className="space-y-3 divide-y divide-border">
              
              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-sm font-medium text-foreground">Document Verification Updates</p>
                  <p className="text-xs text-muted-foreground">Receive notifications when an officer approves or requests fixes on proofs.</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="rounded border-input text-secondary focus:ring-secondary size-4"
                />
              </div>

              <div className="flex items-center justify-between pt-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Appointment Reminders</p>
                  <p className="text-xs text-muted-foreground">Receive reminders prior to your scheduled Passport Seva Kendra slot.</p>
                </div>
                <input
                  type="checkbox"
                  checked={appointmentReminders}
                  onChange={(e) => setAppointmentReminders(e.target.checked)}
                  className="rounded border-input text-secondary focus:ring-secondary size-4"
                />
              </div>

              <div className="flex items-center justify-between pt-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Dispatch & Delivery Tracking</p>
                  <p className="text-xs text-muted-foreground">Get notified when your printed passport has been dispatched by speed post.</p>
                </div>
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="rounded border-input text-secondary focus:ring-secondary size-4"
                />
              </div>

            </div>

            <div className="pt-4 border-t border-border flex justify-end">
              <Button type="submit" variant="primary" size="md">
                Save Preferences
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

    </div>
  );
};

export default Settings;

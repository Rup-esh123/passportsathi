import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { User, Mail, Phone, MapPin, Calendar, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await updateProfile({ name, phone, address });
      if (res.success) {
        setMessage({ type: 'success', text: 'Profile details updated successfully!' });
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile information.'
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div className="pb-2 border-b border-border">
        <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
          User Account
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
          Profile Information
        </h1>
        <p className="text-sm text-muted-foreground">
          View and update your personal contact and residential details.
        </p>
      </div>

      {/* Status Alerts */}
      {message.text && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
            message.type === 'success'
              ? 'border-success/30 bg-success-soft text-success'
              : 'border-destructive/30 bg-destructive-soft text-destructive'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Profile Form Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="grid size-12 place-items-center rounded-full bg-navy text-navy-foreground font-bold text-lg">
              {name ? name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <CardTitle>{name || 'User Profile'}</CardTitle>
              <CardDescription>
                Role: <span className="capitalize font-semibold text-foreground">{user?.role}</span>
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Legal Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Sharma"
                icon={User}
              />

              <Input
                label="Email Address"
                type="email"
                disabled
                value={email}
                helperText="Email address cannot be changed."
                icon={Mail}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                icon={Phone}
              />

              <Input
                label="Primary Residential Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="City, State"
                icon={MapPin}
              />
            </div>

            <div className="pt-4 border-t border-border flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={saving}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

    </div>
  );
};

export default Profile;

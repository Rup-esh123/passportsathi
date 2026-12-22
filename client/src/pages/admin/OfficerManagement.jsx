import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { UserCheck, UserPlus, Mail, Phone, Lock, User, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';

const OfficerManagement = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [officers, setOfficers] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  const fetchOfficers = async () => {
    try {
      const { data } = await API.get('/admin/users', { params: { role: 'officer' } });
      if (data.success) {
        setOfficers(data.users || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchOfficers();
  }, []);

  const handleCreateOfficer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { data } = await API.post('/admin/officers', { name, email, phone, password });
      if (data.success) {
        setSuccess(`Verification Officer account created for ${name}!`);
        setName('');
        setEmail('');
        setPhone('');
        setPassword('');
        await fetchOfficers();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create officer account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Admin / Officers
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            Passport Verification Officer Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Onboard new staff and manage credentials for Passport Seva Kendra verification personnel.
          </p>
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

      {/* Create Officer Form Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="grid size-8 place-items-center rounded-md bg-navy text-navy-foreground">
              <UserPlus className="size-4 text-white" />
            </div>
            <div>
              <CardTitle>Onboard New Verification Officer</CardTitle>
              <CardDescription>
                Create authorized officer accounts with case review permissions.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleCreateOfficer} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Officer Priya Sharma"
                icon={User}
              />

              <Input
                label="Official Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya.officer@passport.dev"
                icon={Mail}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Contact Phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                icon={Phone}
              />

              <Input
                label="Temporary Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                icon={Lock}
                helperText="Minimum 6 characters."
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={loading}
              >
                <UserCheck className="size-4" /> Create Officer Account
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Active Officers Directory */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Active Verification Officers Directory</CardTitle>
              <CardDescription>
                List of currently provisioned staff handling document review pipelines.
              </CardDescription>
            </div>
            <span className="rounded-full bg-info-soft px-2.5 py-1 text-xs font-semibold text-info">
              {officers.length} Active
            </span>
          </div>
        </CardHeader>

        <CardContent>
          {loadingList ? (
            <p className="text-xs text-muted-foreground text-center py-6">Loading officers...</p>
          ) : officers.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">No officers registered yet.</p>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Officer Name</th>
                    <th className="px-4 py-3">Email Address</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Created Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {officers.map((off) => (
                    <tr key={off._id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {off.name}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono">
                        {off.email}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono">
                        {off.phone || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono">
                        {new Date(off.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
};

export default OfficerManagement;

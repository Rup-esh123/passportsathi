import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import { Users, Search, Filter, ShieldCheck, UserCheck, ShieldAlert, RefreshCw } from 'lucide-react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/users', {
        params: { role: roleFilter, search }
      });
      if (data.success) {
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const { data } = await API.patch(`/admin/users/${userId}/role`, { role: newRole });
      if (data.success) {
        await fetchUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user role.');
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return (
          <span className="rounded-full bg-destructive-soft px-2.5 py-0.5 text-xs font-semibold text-destructive border border-destructive/30">
            Admin
          </span>
        );
      case 'officer':
        return (
          <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning border border-warning/30">
            Officer
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-semibold text-info border border-info/30">
            Applicant
          </span>
        );
    }
  };

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Admin / Users
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            User Accounts Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Audit system user accounts, verify access privileges, and reassign roles.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchUsers}
          loading={loading}
          className="shrink-0"
        >
          <RefreshCw className="size-3.5" /> Refresh List
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        
        {/* Search Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchUsers();
          }}
          className="relative flex-1 max-w-md"
        >
          <Search className="size-4 text-muted-foreground absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Name or Email..."
            className="flex h-9 w-full rounded-md border border-input bg-card pl-9 pr-3 py-1 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </form>

        {/* Role Filter */}
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground shrink-0" />
          <span className="text-xs font-medium text-foreground whitespace-nowrap">Role Filter:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="flex h-9 rounded-md border border-input bg-card px-3 py-1 text-xs text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="ALL">All Roles</option>
            <option value="applicant">Applicants</option>
            <option value="officer">Officers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

      </div>

      {/* Users Table */}
      {loading ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
          Loading users registry...
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Users Found"
          description="No user accounts matched the filter or search query."
        />
      ) : (
        <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                <tr>
                  <th className="px-5 py-3">User Details</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Current Role</th>
                  <th className="px-5 py-3">Registered On</th>
                  <th className="px-5 py-3 text-right">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-semibold text-foreground block">{u.name}</span>
                      <span className="text-xs text-muted-foreground font-mono">{u.email}</span>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground font-mono">
                      {u.phone || 'N/A'}
                    </td>
                    <td className="px-5 py-4">
                      {getRoleBadge(u.role)}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground font-mono">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="h-8 rounded-md border border-input bg-card px-2 text-xs text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
                      >
                        <option value="applicant">Applicant</option>
                        <option value="officer">Officer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="md:hidden divide-y divide-border">
            {users.map((u) => (
              <div key={u._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground text-sm">{u.name}</span>
                  {getRoleBadge(u.role)}
                </div>
                <div className="text-xs space-y-1 text-muted-foreground">
                  <p className="font-mono">{u.email}</p>
                  <p className="font-mono">Phone: {u.phone || 'N/A'}</p>
                  <p>Registered: {new Date(u.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-xs text-muted-foreground">Assign Role:</span>
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    className="h-8 rounded-md border border-input bg-card px-2 text-xs text-foreground shadow-sm"
                  >
                    <option value="applicant">Applicant</option>
                    <option value="officer">Officer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
};

export default UserManagement;

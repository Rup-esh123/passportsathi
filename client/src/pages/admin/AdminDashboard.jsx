import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Users,
  FileText,
  Calendar,
  UserCheck,
  ShieldCheck,
  BarChart3,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const { data } = await API.get('/admin/stats');
        if (data.success) {
          setStats(data.stats);
        }
      } catch (err) {
        console.error('Failed to load admin statistics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="w-full px-4 py-12 text-center text-sm text-muted-foreground">
        Loading administrator analytics...
      </div>
    );
  }

  const statusLabels = stats?.statusCounts ? Object.keys(stats.statusCounts) : [];
  const statusValues = stats?.statusCounts ? Object.values(stats.statusCounts) : [];

  const doughnutData = {
    labels: statusLabels.map((s) => s.replace(/_/g, ' ')),
    datasets: [
      {
        data: statusValues,
        backgroundColor: [
          '#0e2646',
          '#2563eb',
          '#16a34a',
          '#d97706',
          '#8b5cf6',
          '#06b6d4',
          '#ef4444',
          '#64748b',
          '#0284c7',
          '#10b981'
        ],
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };

  const typeLabels = stats?.typeCounts ? Object.keys(stats.typeCounts) : ['NEW', 'REISSUE', 'TATKAL'];
  const typeValues = stats?.typeCounts ? Object.values(stats.typeCounts) : [0, 0, 0];

  const barData = {
    labels: typeLabels.map((t) => `${t} PASSPORT`),
    datasets: [
      {
        label: 'Applications Volume',
        data: typeValues,
        backgroundColor: '#2563eb',
        borderRadius: 6
      }
    ]
  };

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Admin / Overview
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            System Administration Console
          </h1>
          <p className="text-sm text-muted-foreground">
            Global operational overview across users, officers, appointments, and application pipelines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/admin/officers">
            <Button size="sm">
              <UserCheck className="size-4" /> Add Officer
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="outline" size="sm">
              <Users className="size-4" /> Manage Users
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Primary Metric Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Registered Users"
          value={stats?.totalUsers || 0}
          hint="Citizen & staff accounts"
          icon={Users}
          tone="info"
        />
        <StatCard
          label="Verification Officers"
          value={stats?.totalOfficers || 0}
          hint="Active staff in PSKs"
          icon={UserCheck}
          tone="default"
        />
        <StatCard
          label="Total Applications"
          value={stats?.totalApplications || 0}
          hint="All recorded submissions"
          icon={FileText}
          tone="success"
        />
        <StatCard
          label="System Health"
          value="Operational"
          hint="MongoDB & REST APIs healthy"
          icon={ShieldCheck}
          tone="success"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        
        {/* Status Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Workflow Status Distribution</CardTitle>
            <CardDescription>
              Real-time snapshot of active application pipeline statuses.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-xs aspect-square">
              {statusValues.length > 0 ? (
                <Doughnut
                  data={doughnutData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                      legend: { position: 'bottom', labels: { boxWidth: 12, font: { family: 'Inter', size: 11 } } }
                    }
                  }}
                />
              ) : (
                <p className="text-xs text-muted-foreground text-center py-10">No status data available.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Application Types Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Applications by Service Category</CardTitle>
            <CardDescription>
              Volume breakdown across New, Re-issue, and Tatkal passports.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="w-full h-72">
              <Bar
                data={barData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false }
                  },
                  scales: {
                    y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                    x: { grid: { display: false } }
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Quick Navigation Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/admin/users"
          className="rounded-xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md block space-y-2"
        >
          <div className="grid size-9 place-items-center rounded-lg bg-info-soft text-info">
            <Users className="size-4.5" />
          </div>
          <h3 className="font-semibold text-sm text-foreground">User Management</h3>
          <p className="text-xs text-muted-foreground">Audit citizen and officer accounts, reset access, and change roles.</p>
        </Link>

        <Link
          to="/admin/officers"
          className="rounded-xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md block space-y-2"
        >
          <div className="grid size-9 place-items-center rounded-lg bg-warning-soft text-warning">
            <UserCheck className="size-4.5" />
          </div>
          <h3 className="font-semibold text-sm text-foreground">Officer Onboarding</h3>
          <p className="text-xs text-muted-foreground">Register new Passport Seva verification officers and assign credentials.</p>
        </Link>

        <Link
          to="/admin/applications"
          className="rounded-xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md block space-y-2"
        >
          <div className="grid size-9 place-items-center rounded-lg bg-success-soft text-success">
            <FileText className="size-4.5" />
          </div>
          <h3 className="font-semibold text-sm text-foreground">Master Applications</h3>
          <p className="text-xs text-muted-foreground">Global administrative log of all citizen passport applications submitted.</p>
        </Link>
      </div>

    </div>
  );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  RefreshCw,
  Clock
} from 'lucide-react';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/notifications');
      if (data.success) {
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error('Failed to load notifications list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      await API.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const markSingleRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'SUCCESS':
        return <CheckCircle2 className="size-5 text-success" />;
      case 'WARNING':
        return <AlertTriangle className="size-5 text-warning" />;
      case 'ERROR':
        return <AlertCircle className="size-5 text-destructive" />;
      default:
        return <Info className="size-5 text-info" />;
    }
  };

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Activity Alerts
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            Notifications Center
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time notifications regarding document reviews, scheduled appointments, and issuance status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={markAllRead}
            disabled={notifications.every((n) => n.isRead)}
          >
            <CheckCheck className="size-4" /> Mark all as read
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchNotifications}
            loading={loading}
          >
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
          Loading notification alerts...
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No Notifications Yet"
          description="You're all caught up! You will be notified here whenever there is an update on your passport files."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item._id}
              onClick={() => !item.isRead && markSingleRead(item._id)}
              className={`rounded-xl border p-5 transition-all flex items-start gap-4 ${
                item.isRead
                  ? 'border-border bg-card shadow-sm'
                  : 'border-secondary/30 bg-info-soft/40 shadow-sm cursor-pointer'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {getNotificationIcon(item.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`text-sm ${item.isRead ? 'font-semibold text-foreground' : 'font-bold text-foreground'}`}>
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                      <Clock className="size-3" />
                      {new Date(item.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    {!item.isRead && (
                      <span className="size-2 rounded-full bg-secondary" title="Unread" />
                    )}
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  {item.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default NotificationsPage;

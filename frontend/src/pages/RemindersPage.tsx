import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reminderApi } from '@/api/reminders';
import { applicationApi } from '@/api/applications';
import type { Reminder, ReminderRequest, ReminderStatus, ReminderType } from '@/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { formatDateTime } from '@/utils/formatters';
import { REMINDER_TYPE_CONFIG } from '@/utils/statusColors';
import {
  Bell,
  Plus,
  CheckCircle2,
  Clock,
  Calendar,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export const RemindersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string>('');

  const { data: remindersData, isLoading } = useQuery({
    queryKey: ['reminders'],
    queryFn: () => reminderApi.getUserReminders(),
  });

  const { data: appsData } = useQuery({
    queryKey: ['applicationsForReminders'],
    queryFn: () => applicationApi.getPipelineApplications(),
  });

  const { register, handleSubmit, reset } = useForm<ReminderRequest>({
    defaultValues: {
      reminderType: 'APPLICATION_FOLLOW_UP',
      dueAt: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 16),
    },
  });

  const createMutation = useMutation({
    mutationFn: (req: ReminderRequest) =>
      reminderApi.createReminder({
        ...req,
        applicationId: selectedAppId || undefined,
        dueAt: new Date(req.dueAt).toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      setIsAddModalOpen(false);
      reset();
      toast.success('Reminder created');
    },
    onError: () => toast.error('Failed to create reminder'),
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => reminderApi.markCompleted(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      toast.success('Reminder marked as completed');
    },
    onError: () => toast.error('Failed to complete reminder'),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => reminderApi.cancelReminder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      toast.success('Reminder cancelled');
    },
    onError: () => toast.error('Failed to cancel reminder'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reminderApi.deleteReminder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      toast.success('Reminder deleted');
    },
    onError: () => toast.error('Failed to delete reminder'),
  });

  const reminders: Reminder[] = remindersData?.data || [];
  const applications = appsData?.data || [];

  const now = new Date();
  const overdueReminders = reminders.filter(
    (r) => r.status === 'PENDING' && new Date(r.dueAt) < now
  );
  const upcomingReminders = reminders.filter(
    (r) => r.status === 'PENDING' && new Date(r.dueAt) >= now
  );
  const completedReminders = reminders.filter((r) => r.status === 'COMPLETED');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Reminders & Tasks</h2>
          <p className="text-sm text-gray-500 mt-1">
            Stay on top of recruiter follow-ups, assessment deadlines, and next steps.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsAddModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          Create Reminder
        </Button>
      </div>

      {/* Overdue Section */}
      {overdueReminders.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-rose-600 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Overdue Reminders ({overdueReminders.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {overdueReminders.map((r) => (
              <ReminderCard
                key={r.id}
                reminder={r}
                isOverdue
                onComplete={() => completeMutation.mutate(r.id)}
                onCancel={() => cancelMutation.mutate(r.id)}
                onDelete={() => deleteMutation.mutate(r.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Reminders Section */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
          <Clock className="w-4 h-4 text-brand-600" /> Upcoming Reminders ({upcomingReminders.length})
        </h3>
        {upcomingReminders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingReminders.map((r) => (
              <ReminderCard
                key={r.id}
                reminder={r}
                onComplete={() => completeMutation.mutate(r.id)}
                onCancel={() => cancelMutation.mutate(r.id)}
                onDelete={() => deleteMutation.mutate(r.id)}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-white border border-dashed border-gray-200 text-center text-xs text-gray-400">
            No pending reminders. Great job staying organized!
          </div>
        )}
      </div>

      {/* Completed Section */}
      {completedReminders.length > 0 && (
        <div className="space-y-3 pt-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Completed ({completedReminders.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {completedReminders.slice(0, 6).map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-xl bg-gray-50/70 border border-gray-200/60 opacity-60 flex items-center justify-between text-xs"
              >
                <div className="truncate">
                  <p className="font-semibold text-gray-700 truncate line-through">{r.title}</p>
                  <p className="text-[10px] text-gray-400">{r.companyName || 'General task'}</p>
                </div>
                <button
                  onClick={() => deleteMutation.mutate(r.id)}
                  className="text-gray-400 hover:text-rose-500 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Reminder Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Reminder"
        description="Set automatic notification for follow-ups and deadlines"
      >
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <Input
            label="Reminder Title"
            placeholder="Follow up with HR recruiter, submit coding test..."
            required
            {...register('title', { required: true })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Reminder Type"
              options={[
                { value: 'APPLICATION_FOLLOW_UP', label: 'Application Follow-up' },
                { value: 'INTERVIEW_REMINDER', label: 'Interview Preparation' },
                { value: 'ASSESSMENT_DEADLINE', label: 'Assessment Deadline' },
                { value: 'RESUME_SUBMISSION', label: 'Resume Submission' },
                { value: 'CUSTOM', label: 'Custom Reminder' },
              ]}
              {...register('reminderType')}
            />

            <Input
              label="Due Date & Time"
              type="datetime-local"
              required
              {...register('dueAt', { required: true })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Link to Application (Optional)
            </label>
            <select
              value={selectedAppId}
              onChange={(e) => setSelectedAppId(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="">None (Personal task)</option>
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.companyName} — {app.jobTitle}
                </option>
              ))}
            </select>
          </div>

          <Textarea
            label="Notes / Instructions"
            placeholder="Add context or questions to ask during follow-up..."
            {...register('message')}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Create Reminder
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// Reminder Card Component
const ReminderCard: React.FC<{
  reminder: Reminder;
  isOverdue?: boolean;
  onComplete: () => void;
  onCancel: () => void;
  onDelete: () => void;
}> = ({ reminder, isOverdue, onComplete, onCancel, onDelete }) => {
  const typeCfg = REMINDER_TYPE_CONFIG[reminder.reminderType] || {
    label: reminder.reminderType,
    color: 'bg-gray-100 text-gray-800',
  };

  return (
    <div
      className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition-all ${
        isOverdue
          ? 'border-rose-200 bg-rose-50/20 shadow-rose-100'
          : 'border-gray-200/80 hover:shadow-md'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeCfg.color}`}>
            {typeCfg.label}
          </span>
          <span
            className={`text-xs font-semibold ${
              isOverdue ? 'text-rose-600' : 'text-gray-500'
            }`}
          >
            {formatDateTime(reminder.dueAt)}
          </span>
        </div>

        <h4 className="text-sm font-bold text-gray-900 mb-1">{reminder.title}</h4>
        {reminder.companyName && (
          <p className="text-xs font-semibold text-brand-600 mb-2">{reminder.companyName}</p>
        )}
        {reminder.message && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-4">{reminder.message}</p>
        )}
      </div>

      <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
        <button
          onClick={onComplete}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Done
        </button>

        <div className="flex gap-1">
          <button
            onClick={onCancel}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            title="Cancel"
          >
            <XCircle className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

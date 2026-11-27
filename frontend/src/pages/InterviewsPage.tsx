import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewApi } from '@/api/interviews';
import { applicationApi } from '@/api/applications';
import type { Interview, InterviewRequest, InterviewStatus, InterviewOutcome } from '@/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { formatDateTime, formatDate } from '@/utils/formatters';
import { INTERVIEW_TYPE_CONFIG } from '@/utils/statusColors';
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  Video,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertCircle,
  User,
  List,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export const InterviewsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string>('');

  const { data: interviewsData, isLoading } = useQuery({
    queryKey: ['allInterviews'],
    queryFn: () => interviewApi.getAllUserInterviews(),
  });

  const { data: appsData } = useQuery({
    queryKey: ['applicationsForInterview'],
    queryFn: () => applicationApi.getPipelineApplications(),
  });

  const { register, handleSubmit, reset } = useForm<InterviewRequest>({
    defaultValues: {
      interviewType: 'TECHNICAL',
      scheduledAt: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
      durationMinutes: 45,
    },
  });

  const scheduleMutation = useMutation({
    mutationFn: (req: InterviewRequest) =>
      interviewApi.scheduleInterview(selectedApplicationId, {
        ...req,
        scheduledAt: new Date(req.scheduledAt).toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allInterviews'] });
      queryClient.invalidateQueries({ queryKey: ['upcomingInterviews'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      setIsScheduleModalOpen(false);
      reset();
      toast.success('Interview scheduled successfully');
    },
    onError: () => toast.error('Failed to schedule interview'),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => interviewApi.cancelInterview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allInterviews'] });
      queryClient.invalidateQueries({ queryKey: ['upcomingInterviews'] });
      toast.success('Interview cancelled');
    },
    onError: () => toast.error('Failed to cancel interview'),
  });

  const outcomeMutation = useMutation({
    mutationFn: ({ id, outcome }: { id: string; outcome: InterviewOutcome }) => {
      const interview = interviews.find((i) => i.id === id);
      if (!interview) throw new Error('Interview not found');
      return interviewApi.updateInterview(id, {
        interviewType: interview.interviewType,
        scheduledAt: interview.scheduledAt,
        durationMinutes: interview.durationMinutes,
        location: interview.location,
        meetingUrl: interview.meetingUrl,
        interviewerName: interview.interviewerName,
        interviewerEmail: interview.interviewerEmail,
        notes: interview.notes,
        status: 'COMPLETED',
        outcome,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allInterviews'] });
      queryClient.invalidateQueries({ queryKey: ['upcomingInterviews'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      toast.success('Outcome recorded');
    },
    onError: () => toast.error('Failed to record interview outcome'),
  });

  const interviews = interviewsData?.data || [];
  const applications = appsData?.data || [];

  const upcomingInterviews = interviews.filter(
    (i) => i.status === 'SCHEDULED' && new Date(i.scheduledAt) >= new Date()
  );
  const pastInterviews = interviews.filter(
    (i) => i.status !== 'SCHEDULED' || new Date(i.scheduledAt) < new Date()
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Interviews</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage your schedule, track interview rounds, and log candidate feedback.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            if (applications.length > 0) {
              setSelectedApplicationId(applications[0].id);
              setIsScheduleModalOpen(true);
            } else {
              toast.error('Please create an application first before scheduling an interview.');
            }
          }}
          icon={<Plus className="w-4 h-4" />}
        >
          Schedule Interview
        </Button>
      </div>

      {/* Upcoming Interviews Section */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-brand-600" /> Upcoming Interviews ({upcomingInterviews.length})
        </h3>

        {upcomingInterviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingInterviews.map((interview) => {
              const typeCfg = INTERVIEW_TYPE_CONFIG[interview.interviewType] || {
                label: interview.interviewType,
                color: 'bg-gray-100 text-gray-800',
              };

              return (
                <div
                  key={interview.id}
                  className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${typeCfg.color}`}>
                        {typeCfg.label}
                      </span>
                      <span className="text-xs font-semibold text-gray-500">
                        {interview.durationMinutes ? `${interview.durationMinutes} min` : '45 min'}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-gray-900">{interview.companyName}</h4>
                    <p className="text-xs text-gray-500 mb-4">{interview.jobTitle}</p>

                    <div className="space-y-2 text-xs text-gray-600 mb-4">
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-900">
                          {formatDateTime(interview.scheduledAt)}
                        </span>
                      </div>
                      {interview.interviewerName && (
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span>{interview.interviewerName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                    {interview.meetingUrl ? (
                      <a
                        href={interview.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 text-xs font-semibold transition-colors"
                      >
                        <Video className="w-3.5 h-3.5" /> Join Link
                      </a>
                    ) : (
                      <span className="text-[11px] text-gray-400">No meeting URL</span>
                    )}

                    <div className="flex gap-1">
                      <button
                        onClick={() => outcomeMutation.mutate({ id: interview.id, outcome: 'PASSED' })}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg text-xs"
                        title="Mark Passed"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => cancelMutation.mutate(interview.id)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs"
                        title="Cancel"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-10 rounded-2xl bg-white border border-dashed border-gray-200 text-center text-xs text-gray-400">
            No upcoming interviews scheduled.
          </div>
        )}
      </div>

      {/* Past / Completed Interviews */}
      <div className="pt-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-2">
          <List className="w-4 h-4 text-gray-500" /> Past & Completed Interviews ({pastInterviews.length})
        </h3>

        {pastInterviews.length > 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Company & Role</th>
                  <th className="px-6 py-3 font-semibold">Type</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Outcome</th>
                  <th className="px-6 py-3 font-semibold">Interviewer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pastInterviews.map((iv) => (
                  <tr key={iv.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-900">{iv.companyName}</p>
                      <p className="text-xs text-gray-500">{iv.jobTitle}</p>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-gray-700">{iv.interviewType}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{formatDateTime(iv.scheduledAt)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          iv.outcome === 'PASSED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : iv.outcome === 'FAILED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {iv.outcome || iv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500">{iv.interviewerName || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-white border border-gray-200 text-center text-xs text-gray-400">
            No past interview history.
          </div>
        )}
      </div>

      {/* Schedule Interview Modal */}
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        title="Schedule Interview"
        description="Book a technical or behavioral interview round"
      >
        <form onSubmit={handleSubmit((d) => scheduleMutation.mutate(d))} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Job Application <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedApplicationId}
              onChange={(e) => setSelectedApplicationId(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
              required
            >
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.companyName} — {app.jobTitle}
                </option>
              ))}
            </select>
          </div>

          <Select
            label="Interview Type"
            options={[
              { value: 'TECHNICAL', label: 'Technical' },
              { value: 'PHONE', label: 'Phone Screen' },
              { value: 'VIDEO', label: 'Video Call' },
              { value: 'BEHAVIORAL', label: 'Behavioral' },
              { value: 'PANEL', label: 'Panel' },
              { value: 'ON_SITE', label: 'On-Site' },
              { value: 'FINAL', label: 'Final Round' },
              { value: 'OTHER', label: 'Other' },
            ]}
            {...register('interviewType')}
          />

          <Input
            label="Date & Time"
            type="datetime-local"
            required
            {...register('scheduledAt', { required: true })}
          />

          <Input
            label="Duration (minutes)"
            type="number"
            placeholder="45"
            {...register('durationMinutes', { valueAsNumber: true })}
          />

          <Input
            label="Meeting URL or Room"
            placeholder="https://meet.google.com/... or Zoom link"
            {...register('meetingUrl')}
          />

          <Input
            label="Interviewer Name"
            placeholder="Alex Smith"
            {...register('interviewerName')}
          />

          <Textarea
            label="Preparation Notes"
            placeholder="Topics, questions to ask, algorithms to review..."
            {...register('notes')}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsScheduleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={scheduleMutation.isPending}>
              Schedule Interview
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

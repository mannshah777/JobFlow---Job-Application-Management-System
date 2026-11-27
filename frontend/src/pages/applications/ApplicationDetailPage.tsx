import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationApi } from '@/api/applications';
import { interviewApi } from '@/api/interviews';
import { activityApi } from '@/api/activity';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatDate, formatDateTime, formatSalaryRange } from '@/utils/formatters';
import type { ApplicationStatus, InterviewRequest, InterviewType } from '@/types';
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  FileText,
  User,
  Mail,
  Phone,
  MessageSquare,
  Plus,
  Trash2,
  CheckCircle2,
  History,
  Activity,
  Star,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export const ApplicationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [noteText, setNoteText] = useState('');
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: appData, isLoading: appLoading, isError: appError, refetch: refetchApp } = useQuery({
    queryKey: ['application', id],
    queryFn: () => applicationApi.getApplication(id!),
    enabled: !!id,
  });

  const { data: historyData } = useQuery({
    queryKey: ['applicationHistory', id],
    queryFn: () => applicationApi.getStatusHistory(id!),
    enabled: !!id,
  });

  const { data: interviewsData } = useQuery({
    queryKey: ['applicationInterviews', id],
    queryFn: () => interviewApi.getInterviewsByApplication(id!),
    enabled: !!id,
  });

  const { data: activityData } = useQuery({
    queryKey: ['applicationActivity', id],
    queryFn: () => activityApi.getApplicationActivity(id!),
    enabled: !!id,
  });

  const statusMutation = useMutation({
    mutationFn: ({ status, note }: { status: ApplicationStatus; note?: string }) =>
      applicationApi.changeStatus(id!, status, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] });
      queryClient.invalidateQueries({ queryKey: ['applicationHistory', id] });
      queryClient.invalidateQueries({ queryKey: ['applicationActivity', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['pipelineApplications'] });
      queryClient.invalidateQueries({ queryKey: ['statusDistribution'] });
      queryClient.invalidateQueries({ queryKey: ['applicationTrends'] });
      queryClient.invalidateQueries({ queryKey: ['conversionRates'] });
      toast.success('Status updated');
    },
    onError: () => toast.error('Failed to update application status'),
  });

  const noteMutation = useMutation({
    mutationFn: (note: string) => applicationApi.addNote(id!, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['application', id] });
      queryClient.invalidateQueries({ queryKey: ['applicationActivity', id] });
      setNoteText('');
      toast.success('Note added');
    },
    onError: () => toast.error('Failed to add note'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => applicationApi.deleteApplication(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['pipelineApplications'] });
      queryClient.invalidateQueries({ queryKey: ['recentApplications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['statusDistribution'] });
      queryClient.invalidateQueries({ queryKey: ['applicationTrends'] });
      queryClient.invalidateQueries({ queryKey: ['conversionRates'] });
      toast.success('Application deleted');
      navigate('/applications');
    },
    onError: () => toast.error('Failed to delete application'),
  });

  // Schedule Interview Form
  const { register: registerInterview, handleSubmit: handleInterviewSubmit, reset: resetInterview } =
    useForm<InterviewRequest>({
      defaultValues: {
        interviewType: 'TECHNICAL',
        scheduledAt: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
        durationMinutes: 45,
      },
    });

  const scheduleMutation = useMutation({
    mutationFn: (req: InterviewRequest) =>
      interviewApi.scheduleInterview(id!, {
        ...req,
        scheduledAt: new Date(req.scheduledAt).toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicationInterviews', id] });
      queryClient.invalidateQueries({ queryKey: ['applicationActivity', id] });
      queryClient.invalidateQueries({ queryKey: ['allInterviews'] });
      queryClient.invalidateQueries({ queryKey: ['upcomingInterviews'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      setIsScheduleModalOpen(false);
      resetInterview();
      toast.success('Interview scheduled');
    },
    onError: () => toast.error('Failed to schedule interview'),
  });

  if (appLoading) {
    return <div className="p-12 text-center text-sm text-gray-500">Loading application details...</div>;
  }

  if (appError) {
    return (
      <div className="p-12 text-center text-sm text-rose-700">
        Could not load this application. Check the backend connection and try again.{' '}
        <button onClick={() => refetchApp()} className="font-semibold underline">Retry</button>
      </div>
    );
  }

  const app = appData?.data;
  if (!app) {
    return (
      <div className="p-12 text-center text-sm text-gray-500">
        Application not found.{' '}
        <Link to="/applications" className="text-brand-600 font-semibold underline">
          Back to list
        </Link>
      </div>
    );
  }

  const statusHistory = historyData?.data || [];
  const interviews = interviewsData?.data || [];
  const activities = activityData?.data || [];

  return (
    <div className="space-y-6">
      {/* Top navigation & action header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/applications"
            className="p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">{app.companyName}</h2>
              <StatusBadge status={app.status} />
              {app.jobUrl && (
                <a
                  href={app.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-brand-600 text-xs flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Posting
                </a>
              )}
            </div>
            <p className="text-sm text-gray-500">{app.jobTitle}</p>
          </div>
        </div>

        {/* Status Transition Control & Actions */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-gray-200">
            <span className="text-xs font-semibold text-gray-500">Status:</span>
            <select
              value={app.status}
              onChange={(e) => statusMutation.mutate({ status: e.target.value as ApplicationStatus })}
              className="text-xs font-bold text-brand-700 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="INTERESTED">Interested</option>
              <option value="APPLIED">Applied</option>
              <option value="ASSESSMENT">Assessment</option>
              <option value="INTERVIEW">Interview</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
              <option value="WITHDRAWN">Withdrawn</option>
            </select>
          </div>

          <Button
            size="sm"
            onClick={() => setIsScheduleModalOpen(true)}
            icon={<Calendar className="w-4 h-4" />}
          >
            Schedule Interview
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="text-rose-600 hover:bg-rose-50 border-rose-200"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Overview & Notes & History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Key metadata cards */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4">
              Application Overview
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-gray-100">
              <div>
                <span className="text-xs text-gray-500 block">Work Mode</span>
                <span className="text-sm font-semibold text-gray-900 capitalize">
                  {app.workMode ? app.workMode.toLowerCase().replace('_', ' ') : '—'}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 block">Location</span>
                <span className="text-sm font-semibold text-gray-900">{app.location || 'Remote'}</span>
              </div>
              <div>
                <span className="text-xs text-gray-500 block">Employment</span>
                <span className="text-sm font-semibold text-gray-900 capitalize">
                  {app.employmentType ? app.employmentType.toLowerCase().replace('_', ' ') : '—'}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 block">Salary Range</span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatSalaryRange(app.salaryMin, app.salaryMax, app.salaryCurrency)}
                </span>
              </div>
            </div>

            {/* Recruiter / Contact info */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <User className="w-4 h-4 text-gray-400" />
                <span>Contact: {app.contactName || 'None assigned'}</span>
              </div>
              {app.contactEmail && (
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <a href={`mailto:${app.contactEmail}`} className="text-brand-600 hover:underline">
                    {app.contactEmail}
                  </a>
                </div>
              )}
              {app.resumeLabel && (
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span>Resume: {app.resumeLabel}</span>
                </div>
              )}
            </div>
          </div>

          {/* Personal Notes & Scratchpad */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 mb-2">Personal Notes & Preparation</h3>
            <p className="text-xs text-gray-500 mb-4">
              Add prep material, salary negotiation notes, or recruiter conversation logs.
            </p>

            {app.personalNotes && (
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-700 whitespace-pre-wrap font-mono mb-4">
                {app.personalNotes}
              </div>
            )}

            <div className="flex gap-2">
              <Textarea
                placeholder="Write a quick update or note..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={2}
              />
              <Button
                size="sm"
                className="self-end"
                onClick={() => noteText.trim() && noteMutation.mutate(noteText.trim())}
                isLoading={noteMutation.isPending}
                disabled={!noteText.trim()}
              >
                Add Note
              </Button>
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-brand-600" />
              <h3 className="text-base font-bold text-gray-900">Activity & Audit Timeline</h3>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
              {activities.length > 0 ? (
                activities.map((act) => (
                  <div key={act.id} className="relative">
                    <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-brand-600 ring-4 ring-white" />
                    <div>
                      <p className="text-xs font-semibold text-gray-900">{act.description}</p>
                      <span className="text-[10px] text-gray-400 mt-0.5 block">
                        {formatDateTime(act.occurredAt)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400">No activity recorded yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Interviews and Status History */}
        <div className="space-y-6">
          {/* Scheduled Interviews Card */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900">Interviews</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsScheduleModalOpen(true)}
                className="text-xs"
              >
                Schedule
              </Button>
            </div>

            <div className="space-y-3">
              {interviews.length > 0 ? (
                interviews.map((iv) => (
                  <div
                    key={iv.id}
                    className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:border-gray-200 transition-all text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-gray-900 mb-1">
                      <span>{iv.interviewType} Interview</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          iv.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : iv.status === 'CANCELLED'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {iv.status}
                      </span>
                    </div>
                    <p className="text-gray-500">{formatDateTime(iv.scheduledAt)}</p>
                    {iv.meetingUrl && (
                      <a
                        href={iv.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-600 font-medium mt-2 inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> Join Meeting
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-xs text-gray-400">
                  No interviews scheduled for this role.
                </div>
              )}
            </div>
          </div>

          {/* Status Change History */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-4 h-4 text-gray-400" />
              <h3 className="text-base font-bold text-gray-900">Status History</h3>
            </div>

            <div className="space-y-3 text-xs">
              {statusHistory.map((sh) => (
                <div key={sh.id} className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-gray-900">
                      {sh.fromStatus ? `${sh.fromStatus} → ` : ''}
                      {sh.toStatus}
                    </span>
                    <span className="text-[10px] text-gray-400">{formatDate(sh.changedAt)}</span>
                  </div>
                  {sh.note && <p className="text-gray-500 text-[11px] mt-0.5">{sh.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Interview Modal */}
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        title="Schedule Interview"
        description={`Schedule an interview round for ${app.companyName}`}
      >
        <form
          onSubmit={handleInterviewSubmit((d) => scheduleMutation.mutate(d))}
          className="space-y-4"
        >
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
            {...registerInterview('interviewType')}
          />

          <Input
            label="Interview Date & Time"
            type="datetime-local"
            required
            {...registerInterview('scheduledAt', { required: true })}
          />

          <Input
            label="Duration (minutes)"
            type="number"
            placeholder="45"
            {...registerInterview('durationMinutes', { valueAsNumber: true })}
          />

          <Input
            label="Meeting URL or Location"
            placeholder="https://zoom.us/j/... or Office address"
            {...registerInterview('meetingUrl')}
          />

          <Input
            label="Interviewer Name"
            placeholder="Alex Smith (Tech Lead)"
            {...registerInterview('interviewerName')}
          />

          <Textarea
            label="Preparation Notes"
            placeholder="Key topics to review, system design prep, questions to ask..."
            {...registerInterview('notes')}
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

      {/* Delete Application Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete Application"
        message={`Are you sure you want to permanently delete your application to ${app.companyName}?`}
        confirmText="Delete"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

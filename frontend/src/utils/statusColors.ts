import type { ApplicationStatus, InterviewStatus, InterviewType, ReminderType } from '@/types';

export const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  INTERESTED: {
    label: 'Interested',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    dot: 'bg-purple-500',
  },
  APPLIED: {
    label: 'Applied',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  ASSESSMENT: {
    label: 'Assessment',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  INTERVIEW: {
    label: 'Interview',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    dot: 'bg-indigo-500',
  },
  OFFER: {
    label: 'Offer',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  REJECTED: {
    label: 'Rejected',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
  WITHDRAWN: {
    label: 'Withdrawn',
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-200',
    dot: 'bg-gray-500',
  },
};

export const INTERVIEW_TYPE_CONFIG: Record<InterviewType, { label: string; color: string }> = {
  PHONE: { label: 'Phone Screen', color: 'bg-blue-100 text-blue-800' },
  VIDEO: { label: 'Video Call', color: 'bg-purple-100 text-purple-800' },
  TECHNICAL: { label: 'Technical', color: 'bg-amber-100 text-amber-800' },
  BEHAVIORAL: { label: 'Behavioral', color: 'bg-emerald-100 text-emerald-800' },
  PANEL: { label: 'Panel Interview', color: 'bg-indigo-100 text-indigo-800' },
  ON_SITE: { label: 'On-Site', color: 'bg-teal-100 text-teal-800' },
  FINAL: { label: 'Final Round', color: 'bg-rose-100 text-rose-800' },
  OTHER: { label: 'Other', color: 'bg-gray-100 text-gray-800' },
};

export const REMINDER_TYPE_CONFIG: Record<ReminderType, { label: string; color: string }> = {
  APPLICATION_FOLLOW_UP: { label: 'Follow-up', color: 'bg-blue-100 text-blue-800' },
  INTERVIEW_REMINDER: { label: 'Interview Prep', color: 'bg-indigo-100 text-indigo-800' },
  ASSESSMENT_DEADLINE: { label: 'Assessment Due', color: 'bg-amber-100 text-amber-800' },
  RESUME_SUBMISSION: { label: 'Resume Due', color: 'bg-emerald-100 text-emerald-800' },
  CUSTOM: { label: 'Custom Reminder', color: 'bg-gray-100 text-gray-800' },
};

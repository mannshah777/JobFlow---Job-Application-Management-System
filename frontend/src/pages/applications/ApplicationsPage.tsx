import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationApi, type ApplicationQueryParams } from '@/api/applications';
import { resumeApi } from '@/api/resumes';
import type { Application, ApplicationRequest, ApplicationStatus, EmploymentType, WorkMode } from '@/types';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/LoadingSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate, formatSalaryRange } from '@/utils/formatters';
import {
  Search,
  Plus,
  Download,
  Filter,
  Star,
  ExternalLink,
  MoreVertical,
  Trash2,
  Edit,
  Eye,
  Briefcase,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export const ApplicationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters & Pagination State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedEmployment, setSelectedEmployment] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(0);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      setIsAddModalOpen(true);
      searchParams.delete('new');
      setSearchParams(searchParams);
    }
  }, [searchParams, setSearchParams]);

  const queryFilters: ApplicationQueryParams = {
    search: searchTerm || undefined,
    status: (selectedStatus as ApplicationStatus) || undefined,
    employmentType: (selectedEmployment as EmploymentType) || undefined,
    page: currentPage,
    size: 10,
    sortBy: 'createdAt',
    sortDir: 'desc',
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['applications', queryFilters],
    queryFn: () => applicationApi.getApplications(queryFilters),
  });

  const { data: resumesData } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumeApi.getResumes(),
  });

  // Create Application Form
  const { register, handleSubmit, reset } = useForm<ApplicationRequest>({
    defaultValues: {
      status: 'INTERESTED',
      employmentType: 'FULL_TIME',
      workMode: 'ON_SITE',
      salaryCurrency: 'USD',
    },
  });

  const createMutation = useMutation({
    mutationFn: (newApp: ApplicationRequest) => applicationApi.createApplication(newApp),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['pipelineApplications'] });
      queryClient.invalidateQueries({ queryKey: ['recentApplications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['statusDistribution'] });
      queryClient.invalidateQueries({ queryKey: ['applicationTrends'] });
      queryClient.invalidateQueries({ queryKey: ['conversionRates'] });
      setIsAddModalOpen(false);
      reset();
      toast.success('Job application created successfully');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create application'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => applicationApi.deleteApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['pipelineApplications'] });
      queryClient.invalidateQueries({ queryKey: ['recentApplications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['statusDistribution'] });
      queryClient.invalidateQueries({ queryKey: ['applicationTrends'] });
      queryClient.invalidateQueries({ queryKey: ['conversionRates'] });
      setDeleteId(null);
      toast.success('Application deleted');
    },
    onError: () => toast.error('Failed to delete application'),
  });

  const starMutation = useMutation({
    mutationFn: (id: string) => applicationApi.toggleStar(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['applications'] }),
    onError: () => toast.error('Failed to update starred application'),
  });

  const handleExportCsv = async () => {
    try {
      await applicationApi.exportCsv();
    } catch {
      toast.error('Failed to export applications');
    }
  };

  const applications = data?.data?.content || [];
  const totalPages = data?.data?.totalPages || 0;
  const totalElements = data?.data?.totalElements || 0;

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Job Applications</h2>
          <p className="text-sm text-gray-500 mt-1">
            Browse, search, and monitor your active applications ({totalElements} total).
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            icon={<Download className="w-4 h-4" />}
          >
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            Add Application
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by company or job title..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(0);
            }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(0);
            }}
            className="border border-gray-300 rounded-xl text-xs font-medium px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="">All Statuses</option>
            <option value="INTERESTED">Interested</option>
            <option value="APPLIED">Applied</option>
            <option value="ASSESSMENT">Assessment</option>
            <option value="INTERVIEW">Interview</option>
            <option value="OFFER">Offer</option>
            <option value="REJECTED">Rejected</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>

          <select
            value={selectedEmployment}
            onChange={(e) => {
              setSelectedEmployment(e.target.value);
              setCurrentPage(0);
            }}
            className="border border-gray-300 rounded-xl text-xs font-medium px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="">All Types</option>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="FREELANCE">Freelance</option>
          </select>
        </div>
      </div>

      {/* Table view */}
      {isLoading ? (
        <TableSkeleton rows={8} />
      ) : isError && !data ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          <p className="font-semibold">Could not load applications.</p>
          <p className="mt-1">{(error as any)?.response?.data?.message || 'Check that the backend is available, then retry.'}</p>
          <Button className="mt-4" variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="w-6 h-6" />}
          title="No job applications found"
          description={
            searchTerm || selectedStatus
              ? 'No applications match your active filters. Try resetting your search.'
              : 'Start organizing your career pipeline by adding your first job application.'
          }
          actionText="Add Application"
          onAction={() => setIsAddModalOpen(true)}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50/70 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3.5 w-10"></th>
                  <th className="px-6 py-3.5 font-semibold">Company & Role</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                  <th className="px-6 py-3.5 font-semibold">Mode & Location</th>
                  <th className="px-6 py-3.5 font-semibold">Salary Range</th>
                  <th className="px-6 py-3.5 font-semibold">Applied</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Star Toggle */}
                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => starMutation.mutate(app.id)}
                        className={`text-gray-300 hover:text-amber-400 transition-colors ${
                          app.starred ? 'text-amber-400' : ''
                        }`}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                    </td>

                    {/* Company & Role */}
                    <td className="px-6 py-4">
                      <Link to={`/applications/${app.id}`} className="group block">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900 group-hover:text-brand-600 transition-colors">
                            {app.companyName}
                          </span>
                          {app.jobUrl && (
                            <a
                              href={app.jobUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{app.jobTitle}</p>
                      </Link>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <StatusBadge status={app.status} size="sm" />
                    </td>

                    {/* Work Mode & Location */}
                    <td className="px-6 py-4">
                      <p className="text-xs font-medium text-gray-900 capitalize">
                        {app.workMode ? app.workMode.toLowerCase().replace('_', ' ') : '—'}
                      </p>
                      <p className="text-[11px] text-gray-500">{app.location || 'Remote / unspecified'}</p>
                    </td>

                    {/* Salary */}
                    <td className="px-6 py-4 text-xs text-gray-600">
                      {formatSalaryRange(app.salaryMin, app.salaryMax, app.salaryCurrency)}
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-xs text-gray-500">
                      {formatDate(app.appliedDate || app.createdAt)}
                    </td>

                    {/* Action buttons */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/applications/${app.id}`}>
                          <button className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
                        </Link>
                        <button
                          onClick={() => setDeleteId(app.id)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalElements={totalElements}
          />
        </div>
      )}

      {/* Add Application Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Job Application"
        description="Track a new career vacancy in your workflow"
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Company Name" placeholder="Google, Netflix, Stripe..." required {...register('companyName', { required: true })} />
            <Input label="Job Title" placeholder="Senior Backend Engineer..." required {...register('jobTitle', { required: true })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select
              label="Pipeline Status"
              options={[
                { value: 'INTERESTED', label: 'Interested' },
                { value: 'APPLIED', label: 'Applied' },
                { value: 'ASSESSMENT', label: 'Assessment' },
                { value: 'INTERVIEW', label: 'Interview' },
                { value: 'OFFER', label: 'Offer' },
                { value: 'REJECTED', label: 'Rejected' },
                { value: 'WITHDRAWN', label: 'Withdrawn' },
              ]}
              {...register('status')}
            />
            <Select
              label="Work Mode"
              options={[
                { value: 'ON_SITE', label: 'On-Site' },
                { value: 'HYBRID', label: 'Hybrid' },
                { value: 'REMOTE', label: 'Remote' },
              ]}
              {...register('workMode')}
            />
            <Select
              label="Employment Type"
              options={[
                { value: 'FULL_TIME', label: 'Full-time' },
                { value: 'PART_TIME', label: 'Part-time' },
                { value: 'CONTRACT', label: 'Contract' },
                { value: 'INTERNSHIP', label: 'Internship' },
                { value: 'FREELANCE', label: 'Freelance' },
              ]}
              {...register('employmentType')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Location" placeholder="San Francisco, CA or Remote" {...register('location')} />
            <Input label="Job Posting URL" type="url" placeholder="https://..." {...register('jobUrl')} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Salary Min" type="number" placeholder="100000" {...register('salaryMin', { valueAsNumber: true })} />
            <Input label="Salary Max" type="number" placeholder="130000" {...register('salaryMax', { valueAsNumber: true })} />
            <Select
              label="Resume Used"
              options={[
                { value: '', label: 'None' },
                ...(resumesData?.data || []).map((r) => ({ value: r.id, label: r.label })),
              ]}
              {...register('resumeVersionId')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Contact / Recruiter Name" placeholder="Sarah Connor" {...register('contactName')} />
            <Input label="Contact Email" type="email" placeholder="sarah@company.com" {...register('contactEmail')} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Create Application
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Delete Job Application"
        message="Are you sure you want to delete this application? All interviews, reminders, and activity timeline events linked to it will also be deleted."
        confirmText="Delete"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

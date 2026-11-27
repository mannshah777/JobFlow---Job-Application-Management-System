import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationApi } from '@/api/applications';
import type { Application, ApplicationStatus } from '@/types';
import { StatusBadge } from '@/components/ui/Badge';
import { formatDate } from '@/utils/formatters';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import { Link } from 'react-router-dom';
import { Plus, Search, ExternalLink, Calendar, MapPin, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const PIPELINE_COLUMNS: Array<{ id: ApplicationStatus; title: string; color: string }> = [
  { id: 'INTERESTED', title: 'Interested', color: 'border-t-purple-500 bg-purple-50/20' },
  { id: 'APPLIED', title: 'Applied', color: 'border-t-blue-500 bg-blue-50/20' },
  { id: 'ASSESSMENT', title: 'Assessment', color: 'border-t-amber-500 bg-amber-50/20' },
  { id: 'INTERVIEW', title: 'Interview', color: 'border-t-indigo-500 bg-indigo-50/20' },
  { id: 'OFFER', title: 'Offer', color: 'border-t-emerald-500 bg-emerald-50/20' },
  { id: 'REJECTED', title: 'Rejected', color: 'border-t-rose-500 bg-rose-50/20' },
  { id: 'WITHDRAWN', title: 'Withdrawn', color: 'border-t-gray-400 bg-gray-50/20' },
];

export const PipelinePage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeCard, setActiveCard] = useState<Application | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['pipelineApplications'],
    queryFn: () => applicationApi.getPipelineApplications(),
  });

  const changeStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicationStatus }) =>
      applicationApi.changeStatus(id, status, 'Moved via Pipeline Board'),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['pipelineApplications'] });
      const previousData = queryClient.getQueryData(['pipelineApplications']);

      queryClient.setQueryData(['pipelineApplications'], (old: any) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.map((app: Application) => (app.id === id ? { ...app, status } : app)),
        };
      });

      return { previousData };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['pipelineApplications'], context.previousData);
      }
      toast.error('Could not update status');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      queryClient.invalidateQueries({ queryKey: ['application'] });
      queryClient.invalidateQueries({ queryKey: ['applicationHistory'] });
      queryClient.invalidateQueries({ queryKey: ['applicationActivity'] });
      queryClient.invalidateQueries({ queryKey: ['pipelineApplications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['statusDistribution'] });
      queryClient.invalidateQueries({ queryKey: ['applicationTrends'] });
      queryClient.invalidateQueries({ queryKey: ['conversionRates'] });
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const applications: Application[] = data?.data || [];
  const filteredApps = searchFilter
    ? applications.filter(
        (a) =>
          a.companyName.toLowerCase().includes(searchFilter.toLowerCase()) ||
          a.jobTitle.toLowerCase().includes(searchFilter.toLowerCase())
      )
    : applications;

  const handleDragStart = (event: DragStartEvent) => {
    const card = applications.find((a) => a.id === event.active.id);
    if (card) setActiveCard(card);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) return;

    const applicationId = String(active.id);
    const newStatus = String(over.id) as ApplicationStatus;

    const currentApp = applications.find((a) => a.id === applicationId);
    if (currentApp && currentApp.status !== newStatus) {
      changeStatusMutation.mutate({ id: applicationId, status: newStatus });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Application Pipeline</h2>
          <p className="text-sm text-gray-500 mt-1">
            Drag and drop cards across columns to update application stages in real time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter pipeline..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <Link to="/applications?new=true">
            <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 shadow-sm transition-colors">
              <Plus className="w-3.5 h-3.5" /> Add Application
            </button>
          </Link>
        </div>
      </div>

      {/* Kanban Board Container */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-6 min-h-[calc(100vh-240px)]">
          {PIPELINE_COLUMNS.map((column) => {
            const columnApps = filteredApps.filter((a) => a.status === column.id);

            return (
              <PipelineColumn
                key={column.id}
                id={column.id}
                title={column.title}
                color={column.color}
                applications={columnApps}
              />
            );
          })}
        </div>

        {/* Drag Overlay Preview */}
        <DragOverlay>
          {activeCard ? <ApplicationCard app={activeCard} isDragging /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

// Column component with drop target
const PipelineColumn: React.FC<{
  id: ApplicationStatus;
  title: string;
  color: string;
  applications: Application[];
}> = ({ id, title, color, applications }) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`w-72 shrink-0 rounded-2xl bg-gray-50 border border-gray-200/80 p-3 flex flex-col transition-colors ${color} ${
        isOver ? 'ring-2 ring-brand-500 bg-brand-50/30' : ''
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-2 py-1.5 mb-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xs uppercase tracking-wider text-gray-700">{title}</span>
          <span className="text-[11px] font-bold text-gray-400 bg-white px-2 py-0.5 rounded-full border border-gray-200">
            {applications.length}
          </span>
        </div>
      </div>

      {/* Cards Scrollable Area */}
      <div className="space-y-3 flex-1 overflow-y-auto">
        {applications.length > 0 ? (
          applications.map((app) => <DraggableCard key={app.id} app={app} />)
        ) : (
          <div className="h-28 rounded-xl border border-dashed border-gray-200 flex items-center justify-center text-[11px] text-gray-400 text-center px-4">
            Drop cards here
          </div>
        )}
      </div>
    </div>
  );
};

// Draggable wrapper
const DraggableCard: React.FC<{ app: Application }> = ({ app }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: app.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 50,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={isDragging ? 'opacity-30' : ''}
    >
      <ApplicationCard app={app} />
    </div>
  );
};

// Application Card representation
const ApplicationCard: React.FC<{ app: Application; isDragging?: boolean }> = ({
  app,
  isDragging,
}) => {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200/80 p-4 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing text-left ${
        isDragging ? 'rotate-2 scale-105 shadow-xl ring-2 ring-brand-500' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <Link
          to={`/applications/${app.id}`}
          onClick={(e) => e.stopPropagation()}
          className="font-bold text-sm text-gray-900 hover:text-brand-600 transition-colors line-clamp-1"
        >
          {app.companyName}
        </Link>
      </div>

      <p className="text-xs text-gray-600 line-clamp-1 mb-3">{app.jobTitle}</p>

      <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
        <span className="capitalize">{app.workMode ? app.workMode.toLowerCase() : 'On-site'}</span>
        <span>{formatDate(app.appliedDate || app.createdAt)}</span>
      </div>
    </div>
  );
};

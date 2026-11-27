import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resumeApi } from '@/api/resumes';
import type { ResumeVersion } from '@/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatDate, formatFileSize } from '@/utils/formatters';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  CheckCircle,
  Clock,
  Eye,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const ResumesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [label, setLabel] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [previewResume, setPreviewResume] = useState<ResumeVersion | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) window.URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const { data: resumesData, isLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumeApi.getResumes(),
  });

  const uploadMutation = useMutation({
    mutationFn: () => {
      if (!selectedFile) throw new Error('No file selected');
      return resumeApi.uploadResume(selectedFile, label, isDefault);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      setIsUploadModalOpen(false);
      setSelectedFile(null);
      setLabel('');
      setIsDefault(false);
      toast.success('Resume uploaded successfully');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to upload resume');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => resumeApi.deleteResume(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      setDeleteId(null);
      toast.success('Resume version deleted');
    },
    onError: () => toast.error('Failed to delete resume'),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size exceeds maximum 10MB limit');
        return;
      }
      setSelectedFile(file);
      if (!label) {
        setLabel(file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleDownload = async (resume: ResumeVersion) => {
    try {
      await resumeApi.downloadResume(resume.id, resume.fileName || `${resume.label}.pdf`);
    } catch {
      toast.error('Failed to download resume');
    }
  };

  const handleView = async (resume: ResumeVersion) => {
    setPreviewResume(resume);
    setPreviewUrl(null);
    const isPdf = resume.contentType === 'application/pdf' || resume.fileName.toLowerCase().endsWith('.pdf');
    if (!isPdf) return;

    setIsPreviewLoading(true);
    try {
      const blob = await resumeApi.getResumeFile(resume.id);
      setPreviewUrl(window.URL.createObjectURL(blob));
    } catch {
      setPreviewResume(null);
      toast.error('Failed to load resume preview');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const closePreview = () => {
    setPreviewResume(null);
    setPreviewUrl(null);
  };

  const resumes: ResumeVersion[] = resumesData?.data || [];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Resume Versions</h2>
          <p className="text-sm text-gray-500 mt-1">
            Store, label, and link tailored resumes to specific job applications.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsUploadModalOpen(true)}
          icon={<Upload className="w-4 h-4" />}
        >
          Upload Resume
        </Button>
      </div>

      {/* Security notice */}
      <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center gap-3 text-xs text-blue-900">
        <ShieldCheck className="w-5 h-5 text-brand-600 shrink-0" />
        <span>
          Resumes are encrypted, isolated per user, and downloaded strictly through authenticated tokens.
        </span>
      </div>

      {/* Resumes Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-sm text-gray-400">Loading resumes...</div>
      ) : resumes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  {resume.isDefault && (
                    <span className="text-[10px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
                      Primary Default
                    </span>
                  )}
                </div>

                <h4 className="text-base font-bold text-gray-900 line-clamp-1">{resume.label}</h4>
                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{resume.fileName}</p>

                <div className="flex items-center gap-4 text-xs text-gray-500 mt-4 pt-4 border-t border-gray-100">
                  <span>Size: {formatFileSize(resume.fileSize)}</span>
                  <span>Uploaded: {formatDate(resume.createdAt)}</span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleView(resume)}
                    icon={<Eye className="w-3.5 h-3.5" />}
                    className="text-xs"
                  >
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(resume)}
                    icon={<Download className="w-3.5 h-3.5" />}
                    className="text-xs"
                  >
                    Download
                  </Button>
                </div>

                <button
                  onClick={() => setDeleteId(resume.id)}
                  className="p-2 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Delete version"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 rounded-2xl bg-white border border-dashed border-gray-200 text-center">
          <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-gray-900">No resumes uploaded yet</h3>
          <p className="text-xs text-gray-500 mt-1 mb-6 max-w-sm mx-auto">
            Upload tailored PDF or DOCX versions for frontend, backend, or full-stack job roles.
          </p>
          <Button size="sm" onClick={() => setIsUploadModalOpen(true)}>
            Upload First Resume
          </Button>
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Resume Version"
        description="Supported formats: PDF, DOCX (Max 10MB)"
      >
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-brand-500 transition-colors cursor-pointer relative bg-gray-50/50">
            <input
              type="file"
              accept=".pdf,.docx,.doc"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-700">
              {selectedFile ? selectedFile.name : 'Click to select or drag and drop file'}
            </p>
            <p className="text-xs text-gray-400 mt-1">PDF or Microsoft Word (DOCX)</p>
          </div>

          <Input
            label="Resume Label"
            placeholder="e.g. Senior Full Stack 2026, Backend Specialist"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isDefault"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded border-gray-300 text-brand-600 focus:ring-brand-500 h-4 w-4"
            />
            <label htmlFor="isDefault" className="text-xs text-gray-700 cursor-pointer">
              Set as primary default resume for new applications
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="outline" onClick={() => setIsUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => uploadMutation.mutate()}
              isLoading={uploadMutation.isPending}
              disabled={!selectedFile}
            >
              Upload Resume
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={previewResume !== null}
        onClose={closePreview}
        title={previewResume?.label || 'Resume preview'}
        description={previewResume?.fileName}
        maxWidth="4xl"
      >
        {isPreviewLoading ? (
          <div className="py-16 text-center text-sm text-gray-500">Loading preview…</div>
        ) : previewUrl ? (
          <iframe
            src={previewUrl}
            title={`Preview of ${previewResume?.fileName || 'resume'}`}
            className="h-[70vh] w-full rounded-lg border border-gray-200"
          />
        ) : (
          <div className="py-10 text-center">
            <FileText className="mx-auto mb-3 h-10 w-10 text-gray-300" />
            <p className="text-sm font-medium text-gray-800">Preview isn’t available for Word documents in this browser.</p>
            <p className="mt-1 text-xs text-gray-500">Download the file to open it in Word or another compatible app.</p>
            {previewResume && (
              <Button className="mt-5" onClick={() => handleDownload(previewResume)} icon={<Download className="h-4 w-4" />}>
                Download resume
              </Button>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Delete Resume Version"
        message="Are you sure you want to delete this resume? Applications using it will remain intact."
        confirmText="Delete"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

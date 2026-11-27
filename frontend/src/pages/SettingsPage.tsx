import React from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/api/auth';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/utils/formatters';
import { User, Lock, ShieldCheck, Mail, MapPin, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const { user, setUser } = useAuthStore();

  // Profile form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { isSubmitting: isProfileSubmitting },
  } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      location: user?.location || '',
      linkedinUrl: user?.linkedinUrl || '',
      portfolioUrl: user?.portfolioUrl || '',
      bio: user?.bio || '',
    },
  });

  // Password form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { isSubmitting: isPasswordSubmitting },
  } = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  const onProfileSubmit = async (data: any) => {
    try {
      const res = await authApi.updateProfile(data);
      setUser(res.data);
      toast.success('Profile updated successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const onPasswordSubmit = async (data: any) => {
    try {
      await authApi.changePassword(data);
      resetPassword();
      toast.success('Password changed successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">Account Settings</h2>
        <p className="text-sm text-gray-500 mt-1">
          Manage your personal details, contact preferences, and login security credentials.
        </p>
      </div>

      {/* Account Info card */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-700 font-bold text-xl flex items-center justify-center">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              {user?.firstName} {user?.lastName}
            </h3>
            <p className="text-xs text-gray-500">{user?.email}</p>
            <span className="text-[11px] text-gray-400 mt-1 block">
              Member since {formatDate(user?.createdAt)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
          <ShieldCheck className="w-4 h-4" /> Active Account
        </div>
      </div>

      {/* Profile Details Form */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-brand-600" /> Personal Information
        </h3>

        <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="First Name" required {...registerProfile('firstName', { required: true })} />
            <Input label="Last Name" required {...registerProfile('lastName', { required: true })} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Phone Number" placeholder="+1 (555) 000-0000" {...registerProfile('phone')} />
            <Input label="Location" placeholder="San Francisco, CA" {...registerProfile('location')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="LinkedIn URL" placeholder="https://linkedin.com/in/..." {...registerProfile('linkedinUrl')} />
            <Input label="Portfolio / Website URL" placeholder="https://..." {...registerProfile('portfolioUrl')} />
          </div>

          <Textarea label="Professional Bio" placeholder="Software engineer passionate about..." {...registerProfile('bio')} />

          <div className="flex justify-end pt-2">
            <Button type="submit" isLoading={isProfileSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Lock className="w-4 h-4 text-brand-600" /> Security & Password
        </h3>

        <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4 max-w-md">
          <Input
            label="Current Password"
            type="password"
            placeholder="••••••••"
            required
            {...registerPassword('currentPassword', { required: true })}
          />

          <Input
            label="New Password"
            type="password"
            placeholder="Min. 8 characters"
            required
            {...registerPassword('newPassword', { required: true, minLength: 8 })}
          />

          <Button type="submit" isLoading={isPasswordSubmitting}>
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
};

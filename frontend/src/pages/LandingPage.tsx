import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import {
  Layers,
  CheckCircle2,
  BarChart2,
  Kanban,
  Calendar,
  Bell,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-brand-500 selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-gray-100 sticky top-0 bg-white/80 backdrop-blur-md z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-500/20">
              <Layers className="w-6 h-6" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-gray-900">JobFlow</span>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="md" icon={<ArrowRight className="w-4 h-4" />}>
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-gray-600 hover:text-gray-900">
                  Sign in
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started Free</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-20 px-6 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold uppercase tracking-wider mb-8">
          <Zap className="w-3.5 h-3.5" /> All-in-One Career Application OS
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 leading-[1.15]">
          Master Your Job Search Journey.{' '}
          <span className="bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">
            From Apply to Offer.
          </span>
        </h1>
        <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Stop managing your job applications across chaotic spreadsheets. JobFlow organizes your pipeline,
          schedules interviews, sets smart reminders, tracks resume versions, and delivers data-backed analytics.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link to={isAuthenticated ? '/dashboard' : '/register'}>
            <Button size="lg" className="px-8 shadow-lg shadow-brand-500/25">
              Start Free Today <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" size="lg" className="px-8">
              Sign In to Your Workspace
            </Button>
          </Link>
        </div>

        {/* Feature badges */}
        <div className="mt-12 flex flex-wrap justify-center items-center gap-8 text-xs font-medium text-gray-500">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> PostgreSQL & Flyway Powered
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-600" /> Private & Resource Isolated
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Automated Smart Reminders
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-50 border-t border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              Designed For High-Performance Job Seekers
            </h2>
            <p className="mt-4 text-base text-gray-600">
              Every tool and metric you need to streamline interviews and maximize your offer rates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 border border-gray-200/80 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6">
                <Kanban className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Kanban Pipeline Board</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Drag-and-drop applications across 7 verified status columns with backend state validation
                and chronological timeline logging.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-200/80 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-brand-600 flex items-center justify-center mb-6">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Interview Calendar</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Schedule technical, behavioral, and panel rounds. Keep interview links, notes, and preparation
                briefs in one place.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-200/80 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-6">
                <Bell className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Automated Reminders</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Background scheduled processor automatically notifies you of pending follow-ups and
                assessment deadlines with exponential backoff.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-12 text-center text-xs text-gray-500">
        <p>© 2026 JobFlow. Built with Spring Boot 3, PostgreSQL, React, and Tailwind CSS.</p>
      </footer>
    </div>
  );
};

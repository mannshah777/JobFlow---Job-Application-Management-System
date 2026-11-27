-- V10: Create additional indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_user_status ON applications(user_id, status);
CREATE INDEX idx_applications_company_name ON applications(user_id, company_name);
CREATE INDEX idx_applications_applied_date ON applications(user_id, applied_date DESC);
CREATE INDEX idx_resume_versions_user_id ON resume_versions(user_id);
CREATE INDEX idx_interviews_application_id ON interviews(application_id);
CREATE INDEX idx_interviews_user_scheduled ON interviews(user_id, scheduled_at);
CREATE INDEX idx_reminders_user_id ON reminders(user_id);
CREATE INDEX idx_reminders_due_pending ON reminders(status, due_at) WHERE status = 'PENDING';
CREATE INDEX idx_notifications_user_created ON notifications(user_id, created_at DESC);

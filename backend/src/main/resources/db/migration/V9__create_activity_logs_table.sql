-- V9: Create activity_logs table
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN (
        'APPLICATION_CREATED', 'STATUS_CHANGED', 'INTERVIEW_SCHEDULED',
        'INTERVIEW_UPDATED', 'INTERVIEW_CANCELLED', 'REMINDER_CREATED',
        'REMINDER_COMPLETED', 'NOTE_ADDED', 'RESUME_ASSOCIATED'
    )),
    description VARCHAR(1000) NOT NULL,
    metadata JSONB,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_application_id ON activity_logs(application_id, occurred_at DESC);

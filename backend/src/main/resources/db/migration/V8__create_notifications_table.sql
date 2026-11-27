-- V8: Create notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('REMINDER', 'STATUS_CHANGE', 'INTERVIEW', 'GENERAL', 'SYSTEM')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    related_entity_id UUID,
    related_entity_type VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id_is_read ON notifications(user_id, is_read);

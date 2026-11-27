-- V4: Create applications table
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    job_title VARCHAR(255) NOT NULL,
    job_url VARCHAR(1000),
    location VARCHAR(255),
    employment_type VARCHAR(30) NOT NULL DEFAULT 'FULL_TIME'
        CHECK (employment_type IN ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE')),
    work_mode VARCHAR(20) NOT NULL DEFAULT 'ON_SITE'
        CHECK (work_mode IN ('REMOTE', 'HYBRID', 'ON_SITE')),
    status VARCHAR(30) NOT NULL DEFAULT 'INTERESTED'
        CHECK (status IN ('INTERESTED', 'APPLIED', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN')),
    salary_min NUMERIC(15, 2),
    salary_max NUMERIC(15, 2),
    salary_currency VARCHAR(10) DEFAULT 'USD',
    applied_date DATE,
    deadline_date DATE,
    job_description TEXT,
    personal_notes TEXT,
    resume_version_id UUID REFERENCES resume_versions(id) ON DELETE SET NULL,
    contact_name VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    referral_source VARCHAR(255),
    priority INTEGER NOT NULL DEFAULT 0 CHECK (priority >= 0 AND priority <= 5),
    is_starred BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER applications_updated_at
    BEFORE UPDATE ON applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

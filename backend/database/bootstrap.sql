IF OBJECT_ID(N'dbo.users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        full_name NVARCHAR(150) NOT NULL,
        email NVARCHAR(255) NOT NULL UNIQUE,
        password_hash NVARCHAR(255) NOT NULL,
        phone NVARCHAR(30) NOT NULL,
        nic NVARCHAR(20) NOT NULL UNIQUE,
        role NVARCHAR(20) NOT NULL,
        district NVARCHAR(100) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_users_role CHECK (role IN (N'donor', N'recipient', N'admin'))
    );
END;

IF OBJECT_ID(N'dbo.donor_profiles', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.donor_profiles (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        blood_group NVARCHAR(5) NOT NULL,
        age INT NOT NULL,
        gender NVARCHAR(20) NOT NULL,
        donor_type NVARCHAR(30) NOT NULL,
        health_status NVARCHAR(20) NOT NULL,
        hla_data NVARCHAR(20) NOT NULL,
        crossmatch_status NVARCHAR(20) NOT NULL,
        kidney_function_status NVARCHAR(20) NOT NULL,
        infection_screening_status NVARCHAR(20) NOT NULL,
        consent_status BIT NOT NULL,
        hospital_name NVARCHAR(150) NOT NULL,
        availability_status NVARCHAR(20) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_donor_profiles_user FOREIGN KEY (user_id) REFERENCES dbo.users(id),
        CONSTRAINT CK_donor_profiles_blood_group CHECK (blood_group IN (N'O', N'A', N'B', N'AB')),
        CONSTRAINT CK_donor_profiles_age CHECK (age BETWEEN 18 AND 65),
        CONSTRAINT CK_donor_profiles_health_status CHECK (health_status IN (N'excellent', N'good', N'fair', N'poor', N'unfit')),
        CONSTRAINT CK_donor_profiles_hla_data CHECK (hla_data IN (N'high', N'medium', N'low', N'unknown')),
        CONSTRAINT CK_donor_profiles_crossmatch_status CHECK (crossmatch_status IN (N'negative', N'pending', N'positive')),
        CONSTRAINT CK_donor_profiles_availability_status CHECK (availability_status IN (N'available', N'pending', N'unavailable'))
    );
END;

IF OBJECT_ID(N'dbo.recipient_profiles', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.recipient_profiles (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL UNIQUE,
        blood_group NVARCHAR(5) NOT NULL,
        age INT NOT NULL,
        gender NVARCHAR(20) NOT NULL,
        urgency_level NVARCHAR(20) NOT NULL,
        hla_data NVARCHAR(20) NOT NULL,
        crossmatch_status NVARCHAR(20) NOT NULL,
        dialysis_status NVARCHAR(20) NOT NULL,
        waiting_time_months INT NOT NULL,
        medical_readiness_status NVARCHAR(20) NOT NULL,
        hospital_name NVARCHAR(150) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_recipient_profiles_user FOREIGN KEY (user_id) REFERENCES dbo.users(id),
        CONSTRAINT CK_recipient_profiles_blood_group CHECK (blood_group IN (N'O', N'A', N'B', N'AB')),
        CONSTRAINT CK_recipient_profiles_age CHECK (age BETWEEN 1 AND 90),
        CONSTRAINT CK_recipient_profiles_urgency CHECK (urgency_level IN (N'critical', N'high', N'medium', N'low')),
        CONSTRAINT CK_recipient_profiles_hla_data CHECK (hla_data IN (N'high', N'medium', N'low', N'unknown')),
        CONSTRAINT CK_recipient_profiles_crossmatch_status CHECK (crossmatch_status IN (N'negative', N'pending', N'positive')),
        CONSTRAINT CK_recipient_profiles_waiting_time CHECK (waiting_time_months >= 0),
        CONSTRAINT CK_recipient_profiles_medical_readiness CHECK (medical_readiness_status IN (N'fit', N'pending', N'unfit'))
    );
END;

IF OBJECT_ID(N'dbo.matches', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.matches (
        id INT IDENTITY(1,1) PRIMARY KEY,
        donor_id INT NOT NULL,
        recipient_id INT NOT NULL,
        compatibility_score INT NOT NULL,
        match_status NVARCHAR(30) NOT NULL,
        match_reason NVARCHAR(MAX) NOT NULL,
        reviewed_by_admin BIT NOT NULL DEFAULT 0,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_matches_donor FOREIGN KEY (donor_id) REFERENCES dbo.donor_profiles(id),
        CONSTRAINT FK_matches_recipient FOREIGN KEY (recipient_id) REFERENCES dbo.recipient_profiles(id),
        CONSTRAINT CK_matches_score CHECK (compatibility_score BETWEEN 0 AND 100),
        CONSTRAINT CK_matches_status CHECK (
            match_status IN (
                N'not_eligible',
                N'weak_match',
                N'possible_match',
                N'good_match',
                N'strong_match',
                N'under_review',
                N'approved',
                N'hold',
                N'rejected'
            )
        ),
        CONSTRAINT UQ_matches_pair UNIQUE (donor_id, recipient_id)
    );
END;

IF OBJECT_ID(N'dbo.audit_logs', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.audit_logs (
        id INT IDENTITY(1,1) PRIMARY KEY,
        action_type NVARCHAR(50) NOT NULL,
        actor_user_id INT NULL,
        target_id INT NOT NULL,
        description NVARCHAR(500) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_audit_logs_actor FOREIGN KEY (actor_user_id) REFERENCES dbo.users(id)
    );
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_users_role' AND object_id = OBJECT_ID(N'dbo.users'))
BEGIN
    CREATE INDEX IX_users_role ON dbo.users(role);
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_users_district' AND object_id = OBJECT_ID(N'dbo.users'))
BEGIN
    CREATE INDEX IX_users_district ON dbo.users(district);
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_donor_profiles_blood_group' AND object_id = OBJECT_ID(N'dbo.donor_profiles'))
BEGIN
    CREATE INDEX IX_donor_profiles_blood_group ON dbo.donor_profiles(blood_group);
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_recipient_profiles_blood_group' AND object_id = OBJECT_ID(N'dbo.recipient_profiles'))
BEGIN
    CREATE INDEX IX_recipient_profiles_blood_group ON dbo.recipient_profiles(blood_group);
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_matches_status' AND object_id = OBJECT_ID(N'dbo.matches'))
BEGIN
    CREATE INDEX IX_matches_status ON dbo.matches(match_status);
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_audit_logs_actor' AND object_id = OBJECT_ID(N'dbo.audit_logs'))
BEGIN
    CREATE INDEX IX_audit_logs_actor ON dbo.audit_logs(actor_user_id);
END;

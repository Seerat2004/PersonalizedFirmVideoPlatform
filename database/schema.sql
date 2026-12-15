
-- 1. USERS TABLE
CREATE TABLE users (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. FIRMS TABLE
CREATE TABLE firms (
    firm_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    business_name VARCHAR(200) NOT NULL,
    business_type VARCHAR(50) NOT NULL CHECK (
        business_type IN (
            'Retirement Planning',
            'DAF',
            'Equity',
            'Mutual Funds'
        )
    ),
    business_sub_type VARCHAR(150),
    phone VARCHAR(30),
    email VARCHAR(255),
    website TEXT,
    address TEXT,
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    description TEXT,
    services TEXT[],
    data_version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. USER-FIRM MAPPING TABLE
CREATE TABLE user_firms (
    user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    firm_id BIGINT NOT NULL REFERENCES firms(firm_id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, firm_id)
);

-- 4. FIRM STATISTICS TABLE
CREATE TABLE firm_statistics (
    statistic_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    firm_id BIGINT NOT NULL REFERENCES firms(firm_id) ON DELETE CASCADE,
    statistic_name VARCHAR(150) NOT NULL,
    statistic_value TEXT NOT NULL,
    approved_for_video BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. GENERATED VIDEOS TABLE
CREATE TABLE generated_videos (
    video_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    firm_id BIGINT NOT NULL REFERENCES firms(firm_id) ON DELETE CASCADE,
    data_version INTEGER NOT NULL,
    video_version INTEGER NOT NULL DEFAULT 1,
    video_url TEXT,
    storage_key TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'ready', 'failed')),
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (firm_id, data_version)
);

-- INDEXES FOR FASTER LOOKUPS
CREATE INDEX idx_user_firms_firm_id
ON user_firms(firm_id);

CREATE INDEX idx_firm_statistics_firm_id
ON firm_statistics(firm_id);

CREATE INDEX idx_generated_videos_firm_id
ON generated_videos(firm_id);

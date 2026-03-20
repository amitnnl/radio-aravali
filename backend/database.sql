CREATE DATABASE IF NOT EXISTS radio_aravali;
USE radio_aravali;

-- Admins / Editors table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'editor') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Radio Jockeys
CREATE TABLE IF NOT EXISTS rjs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    bio TEXT,
    image_url VARCHAR(255),
    social_links JSON NULL COMMENT 'Store as {"fb": "URL", "insta": "URL"}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Programs / Schedule
CREATE TABLE IF NOT EXISTS shows_schedule (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    rj_id INT NULL,
    day_of_week VARCHAR(10) NOT NULL COMMENT 'Monday, Tuesday, etc.',
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    description TEXT,
    FOREIGN KEY (rj_id) REFERENCES rjs(id) ON DELETE SET NULL
);

-- Blog / News
CREATE TABLE IF NOT EXISTS news_blogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    content LONGTEXT NOT NULL,
    image_url VARCHAR(255),
    author_id INT NULL,
    published_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Listener Requests
CREATE TABLE IF NOT EXISTS listener_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_name VARCHAR(255) NOT NULL,
    phone_whatsapp VARCHAR(20),
    message TEXT NOT NULL,
    status ENUM('pending', 'read', 'played') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Site Settings (Phone number, Streaming URL, etc.)
CREATE TABLE IF NOT EXISTS settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT
);

-- Insert Default Settings
INSERT IGNORE INTO settings (setting_key, setting_value) VALUES 
('streaming_url', 'https://listen.radionomy.com/example_stream'),
('whatsapp_number', '+919999999999'),
('email_contact', 'contact@radioaravali.com');

-- Paysheet API Database Initialization Script
-- This script runs when MySQL container starts for the first time

-- Create development database if not exists
CREATE DATABASE IF NOT EXISTS paysheet_dev_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create test database if not exists
CREATE DATABASE IF NOT EXISTS paysheet_test_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Grant all privileges to paysheet_user
GRANT ALL PRIVILEGES ON paysheet_dev_db.* TO 'paysheet_user'@'%';
GRANT ALL PRIVILEGES ON paysheet_test_db.* TO 'paysheet_user'@'%';

-- Flush privileges
FLUSH PRIVILEGES;

-- Display databases
SHOW DATABASES;

-- Display users
SELECT User, Host FROM mysql.user WHERE User = 'paysheet_user';

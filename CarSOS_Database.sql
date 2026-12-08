
CREATE DATABASE carsos;

USE carsos;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100),
    email VARCHAR(150) UNIQUE,
    password_hash VARCHAR(255),
    phone VARCHAR(20),
    role ENUM('CUSTOMER', 'PROVIDER', 'WORKER'),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE centers (
    center_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    center_name VARCHAR(150),
    address VARCHAR(255),
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE workers (
    worker_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    center_id INT,
    specialization VARCHAR(100),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (center_id) REFERENCES centers(center_id)
);

CREATE TABLE diagnostic_options (
    diagnostic_option_id INT AUTO_INCREMENT PRIMARY KEY,
    option_name VARCHAR(100),
    description VARCHAR(255)
);

CREATE TABLE requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT,
    center_id INT,
    assigned_worker_id INT NULL,
    diagnostic_option_id INT NULL,
    car_info VARCHAR(255),
    problem_description TEXT,
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    address VARCHAR(255),
    service_type ENUM('BATTERY', 'TIRE', 'FUEL', 'TOWING', 'GENERAL'),
    status ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'ASSIGNED') DEFAULT 'PENDING',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES users(user_id),
    FOREIGN KEY (center_id) REFERENCES centers(center_id),
    FOREIGN KEY (assigned_worker_id) REFERENCES workers(worker_id),
    FOREIGN KEY (diagnostic_option_id) REFERENCES diagnostic_options(diagnostic_option_id)
);

SHOW DATABASES;

USE carsos;

SELECT DATABASE();

SHOW TABLES;

DESCRIBE users;

DESCRIBE centers;

DESCRIBE workers;

DESCRIBE diagnostic_options;

DESCRIBE requests;
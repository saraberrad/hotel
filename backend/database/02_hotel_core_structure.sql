USE hotel_db;

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(30),
    address_line VARCHAR(255),
    city VARCHAR(120),
    country VARCHAR(120),
    identity_document VARCHAR(80),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_customers_email (email),
    UNIQUE KEY uk_customers_phone (phone)
);

CREATE TABLE IF NOT EXISTS room_types (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    base_price DECIMAL(10,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rooms (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    room_number VARCHAR(20) NOT NULL UNIQUE,
    room_type_id BIGINT NOT NULL,
    capacity INT NOT NULL,
    floor_number INT,
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'DISPONIBLE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_rooms_room_type FOREIGN KEY (room_type_id) REFERENCES room_types(id),
    INDEX idx_rooms_status (status)
);

CREATE TABLE IF NOT EXISTS room_status_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    room_id BIGINT NOT NULL,
    old_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    changed_by_user_id BIGINT,
    note VARCHAR(255),
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_room_status_history_room FOREIGN KEY (room_id) REFERENCES rooms(id),
    CONSTRAINT fk_room_status_history_user FOREIGN KEY (changed_by_user_id) REFERENCES users(id),
    INDEX idx_room_status_history_room_changed_at (room_id, changed_at)
);

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    customer_id BIGINT NOT NULL,
    room_id BIGINT,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    guests_count INT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'EN_ATTENTE',
    payment_type VARCHAR(40),
    notes TEXT,
    created_by_user_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_bookings_room FOREIGN KEY (room_id) REFERENCES rooms(id),
    CONSTRAINT fk_bookings_creator FOREIGN KEY (created_by_user_id) REFERENCES users(id),
    CONSTRAINT chk_bookings_dates CHECK (check_out_date > check_in_date),
    INDEX idx_bookings_room_dates (room_id, check_in_date, check_out_date),
    INDEX idx_bookings_customer (customer_id),
    INDEX idx_bookings_status (status)
);

CREATE TABLE IF NOT EXISTS stays (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    booking_id BIGINT NOT NULL,
    room_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    check_in_at DATETIME,
    check_out_at DATETIME,
    status VARCHAR(30) NOT NULL DEFAULT 'OUVERT',
    total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_stays_booking FOREIGN KEY (booking_id) REFERENCES bookings(id),
    CONSTRAINT fk_stays_room FOREIGN KEY (room_id) REFERENCES rooms(id),
    CONSTRAINT fk_stays_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    UNIQUE KEY uk_stays_booking (booking_id),
    INDEX idx_stays_status (status)
);

CREATE TABLE IF NOT EXISTS housekeeping_tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    room_id BIGINT NOT NULL,
    stay_id BIGINT,
    assigned_to_user_id BIGINT,
    status VARCHAR(30) NOT NULL DEFAULT 'A_FAIRE',
    note TEXT,
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    CONSTRAINT fk_housekeeping_room FOREIGN KEY (room_id) REFERENCES rooms(id),
    CONSTRAINT fk_housekeeping_stay FOREIGN KEY (stay_id) REFERENCES stays(id),
    CONSTRAINT fk_housekeeping_assignee FOREIGN KEY (assigned_to_user_id) REFERENCES users(id),
    INDEX idx_housekeeping_status (status),
    INDEX idx_housekeeping_room (room_id)
);

CREATE TABLE IF NOT EXISTS extra_items (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    unit_price DECIMAL(10,2) NOT NULL,
    tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stay_extras (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    stay_id BIGINT NOT NULL,
    extra_item_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_stay_extras_stay FOREIGN KEY (stay_id) REFERENCES stays(id),
    CONSTRAINT fk_stay_extras_item FOREIGN KEY (extra_item_id) REFERENCES extra_items(id),
    INDEX idx_stay_extras_stay (stay_id)
);

CREATE TABLE IF NOT EXISTS invoices (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    stay_id BIGINT NOT NULL,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(30) NOT NULL DEFAULT 'EN_ATTENTE',
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    taxes_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discount_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    issued_at DATETIME,
    due_at DATETIME,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_invoices_stay FOREIGN KEY (stay_id) REFERENCES stays(id),
    UNIQUE KEY uk_invoices_stay (stay_id),
    INDEX idx_invoices_status (status)
);

CREATE TABLE IF NOT EXISTS invoice_lines (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    invoice_id BIGINT NOT NULL,
    label VARCHAR(150) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    line_total DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_invoice_lines_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id),
    INDEX idx_invoice_lines_invoice (invoice_id)
);

CREATE TABLE IF NOT EXISTS payments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    invoice_id BIGINT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(40) NOT NULL,
    payment_reference VARCHAR(100),
    paid_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by_user_id BIGINT,
    note VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id),
    CONSTRAINT fk_payments_user FOREIGN KEY (created_by_user_id) REFERENCES users(id),
    INDEX idx_payments_invoice (invoice_id)
);

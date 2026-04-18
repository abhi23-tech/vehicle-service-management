-- 1. CUSTOMER
CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone_no VARCHAR(15),
    email VARCHAR(100),
    address TEXT
);

-- 2. VEHICLE
CREATE TABLE vehicles (
    vehicle_id SERIAL PRIMARY KEY,
    reg_no VARCHAR(20) UNIQUE NOT NULL,
    model VARCHAR(50),
    brand VARCHAR(50),
    year INT,
    customer_id INT,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE
);

-- 3. MECHANIC
CREATE TABLE mechanics (
    mech_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    specialization VARCHAR(100),
    phone_no VARCHAR(15)
);

-- 4. SERVICE_RECORD
CREATE TABLE service_records (
    service_id SERIAL PRIMARY KEY,
    service_date DATE,
    cost DECIMAL(10,2),
    vehicle_id INT,
    mech_id INT,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE,
    FOREIGN KEY (mech_id) REFERENCES mechanics(mech_id) ON DELETE SET NULL
);

-- 5. SPARE_PART
CREATE TABLE spare_parts (
    part_id SERIAL PRIMARY KEY,
    part_name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2),
    stock INT DEFAULT 0
);

-- 6. SERVICE_PART (Resolving M:N Relationship)
CREATE TABLE service_parts (
    service_id INT,
    part_id INT,
    quantity INT DEFAULT 1,
    PRIMARY KEY (service_id, part_id),
    FOREIGN KEY (service_id) REFERENCES service_records(service_id) ON DELETE CASCADE,
    FOREIGN KEY (part_id) REFERENCES spare_parts(part_id) ON DELETE CASCADE
);

-- 7. BILL
CREATE TABLE bills (
    bill_id SERIAL PRIMARY KEY,
    service_id INT UNIQUE,
    amount DECIMAL(10,2),
    payment_date DATE,
    payment_mode VARCHAR(20),
    status VARCHAR(20),
    FOREIGN KEY (service_id) REFERENCES service_records(service_id) ON DELETE CASCADE
);

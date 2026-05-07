CREATE DATABASE IF NOT EXISTS epms;
USE epms;

-- 1. Users table (Only for insert)
CREATE TABLE IF NOT EXISTS users (
    username VARCHAR(50) PRIMARY KEY,
    password VARCHAR(255) NOT NULL
);

-- 2. Departments table (Only for insert)
CREATE TABLE IF NOT EXISTS departments (
    departmentcode VARCHAR(10) PRIMARY KEY,
    departname VARCHAR(100) NOT NULL,
    grosssalary DECIMAL(10,2) NOT NULL
);

-- 3. Employee table (Only for insert)
CREATE TABLE IF NOT EXISTS employee (
    employeenumber VARCHAR(20) PRIMARY KEY,
    firstname VARCHAR(50) NOT NULL,
    lastname VARCHAR(50) NOT NULL,
    position VARCHAR(50),
    address VARCHAR(255),
    telephone VARCHAR(20),
    gender VARCHAR(10),
    hireddate DATE,
    departmentcode VARCHAR(10),
    FOREIGN KEY (departmentcode) REFERENCES departments(departmentcode) ON DELETE SET NULL
);

-- 4. Salary table (Insert, Retrieve, Update, Delete)
CREATE TABLE IF NOT EXISTS salary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employeenumber VARCHAR(20),
    grosssalary DECIMAL(10,2) NOT NULL,
    totaldeduction DECIMAL(10,2) NOT NULL,
    netsalary DECIMAL(10,2) NOT NULL,
    month VARCHAR(20) NOT NULL,
    FOREIGN KEY (employeenumber) REFERENCES employee(employeenumber) ON DELETE CASCADE
);
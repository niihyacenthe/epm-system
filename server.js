var express = require('express');
var mysql = require('mysql2');
var cors = require('cors');
var session = require('express-session');

var app = express();

// Allow frontend (Vite) to send cookies and session data
// Using a function to allow any localhost port (Vite can start on different ports)
app.use(cors({
    origin: function(origin, callback) {
        // Allow requests with no origin (like curl/Postman) or any localhost port
        if (!origin || origin.startsWith('http://localhost:')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

app.use(express.json());

// Session setup
app.use(session({
    secret: 'epms-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// MySQL connection using XAMPP defaults
var db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'epms'
});

db.connect(function(err) {
    if (err) {
        console.error('Database connection failed:', err.message);
        return;
    }
    console.log('Connected to MySQL database!');
});

// ========================
//   AUTH ROUTES
// ========================

// Sign Up
app.post('/api/users', function(req, res) {
    var username = req.body.username;
    var password = req.body.password;
    var sql = 'INSERT INTO users (username, password) VALUES (?, ?)';
    db.query(sql, [username, password], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'User created successfully!' });
    });
});

// Login
app.post('/api/login', function(req, res) {
    var username = req.body.username;
    var password = req.body.password;
    var sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.query(sql, [username, password], function(err, results) {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            req.session.user = results[0].username;
            res.json({ message: 'Login successful!', user: req.session.user });
        } else {
            res.status(401).json({ error: 'Invalid username or password' });
        }
    });
});

// Check session (used to stay logged in on page reload)
app.get('/api/session', function(req, res) {
    if (req.session.user) {
        res.json({ user: req.session.user });
    } else {
        res.status(401).json({ error: 'Not logged in' });
    }
});

// Logout
app.post('/api/logout', function(req, res) {
    req.session.destroy();
    res.json({ message: 'Logged out successfully!' });
});

// ========================
//   DEPARTMENT (Insert + Get all)
// ========================

// Get All Departments (for dropdowns)
app.get('/api/departments', function(req, res) {
    var sql = 'SELECT departmentcode, departname FROM departments';
    db.query(sql, function(err, results) {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/departments', function(req, res) {
    var departmentcode = req.body.departmentcode;
    var departname = req.body.departname;
    var grosssalary = req.body.grosssalary;
    var sql = 'INSERT INTO departments (departmentcode, departname, grosssalary) VALUES (?, ?, ?)';
    db.query(sql, [departmentcode, departname, grosssalary], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Department added successfully!' });
    });
});

// ========================
//   EMPLOYEE (Insert + Get all)
// ========================

// Get All Employees (for dropdowns)
app.get('/api/employees', function(req, res) {
    var sql = 'SELECT employeenumber, firstname, lastname FROM employee';
    db.query(sql, function(err, results) {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/employees', function(req, res) {
    var employeenumber = req.body.employeenumber;
    var firstname = req.body.firstname;
    var lastname = req.body.lastname;
    var position = req.body.position;
    var address = req.body.address;
    var telephone = req.body.telephone;
    var gender = req.body.gender;
    var hireddate = req.body.hireddate;
    var departmentcode = req.body.departmentcode;
    var sql = 'INSERT INTO employee (employeenumber, firstname, lastname, position, address, telephone, gender, hireddate, departmentcode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [employeenumber, firstname, lastname, position, address, telephone, gender, hireddate, departmentcode], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Employee added successfully!' });
    });
});

// ========================
//   SALARY (Full CRUD)
// ========================

// Insert Salary
app.post('/api/salary', function(req, res) {
    var employeenumber = req.body.employeenumber;
    var grosssalary = req.body.grosssalary;
    var totaldeduction = req.body.totaldeduction;
    var netsalary = req.body.netsalary;
    var month = req.body.month;
    var sql = 'INSERT INTO salary (employeenumber, grosssalary, totaldeduction, netsalary, month) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [employeenumber, grosssalary, totaldeduction, netsalary, month], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Salary recorded successfully!' });
    });
});

// Get All Salaries
app.get('/api/salary', function(req, res) {
    var sql = 'SELECT * FROM salary';
    db.query(sql, function(err, results) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json(results);
    });
});

// Update Salary
app.put('/api/salary/:id', function(req, res) {
    var id = req.params.id;
    var employeenumber = req.body.employeenumber;
    var grosssalary = req.body.grosssalary;
    var totaldeduction = req.body.totaldeduction;
    var netsalary = req.body.netsalary;
    var month = req.body.month;
    var sql = 'UPDATE salary SET employeenumber=?, grosssalary=?, totaldeduction=?, netsalary=?, month=? WHERE id=?';
    db.query(sql, [employeenumber, grosssalary, totaldeduction, netsalary, month, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Salary updated successfully!' });
    });
});

// Delete Salary
app.delete('/api/salary/:id', function(req, res) {
    var id = req.params.id;
    var sql = 'DELETE FROM salary WHERE id=?';
    db.query(sql, [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Salary deleted successfully!' });
    });
});

// ========================
//   DASHBOARD STATS
// ========================
app.get('/api/dashboard', function(req, res) {
    var stats = {};

    db.query('SELECT COUNT(*) AS total FROM employee', function(err, empResult) {
        if (err) return res.status(500).json({ error: err.message });
        stats.totalEmployees = empResult[0].total;

        db.query('SELECT COUNT(*) AS total FROM departments', function(err, deptResult) {
            if (err) return res.status(500).json({ error: err.message });
            stats.totalDepartments = deptResult[0].total;

            db.query('SELECT COUNT(*) AS total FROM salary', function(err, salResult) {
                if (err) return res.status(500).json({ error: err.message });
                stats.totalSalaryRecords = salResult[0].total;

                db.query('SELECT SUM(netsalary) AS total FROM salary', function(err, netResult) {
                    if (err) return res.status(500).json({ error: err.message });
                    stats.totalNetSalaryPaid = netResult[0].total || 0;
                    res.json(stats);
                });
            });
        });
    });
});

var PORT = 5000;
app.listen(PORT, function() {
    console.log('Server running on port ' + PORT);
});
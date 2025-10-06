const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const ExcelJS = require('exceljs');
const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Database setup
const db = new sqlite3.Database('./luct.db');

// Create tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseCode TEXT UNIQUE,
    courseName TEXT,
    totalStudents INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    facultyName TEXT,
    className TEXT,
    weekOfReporting TEXT,
    dateOfLecture TEXT,
    courseCode TEXT,
    lecturerName TEXT,
    actualStudentsPresent INTEGER,
    totalRegisteredStudents INTEGER,
    venue TEXT,
    scheduledTime TEXT,
    topicTaught TEXT,
    learningOutcomes TEXT,
    recommendations TEXT,
    FOREIGN KEY (courseCode) REFERENCES courses (courseCode)
  )`);

  // Insert sample data
  db.run(`INSERT OR IGNORE INTO courses (courseCode, courseName, totalStudents) VALUES ('CS101', 'Introduction to Computer Science', 50)`);
  db.run(`INSERT OR IGNORE INTO courses (courseCode, courseName, totalStudents) VALUES ('MATH201', 'Calculus II', 40)`);
  db.run(`INSERT OR IGNORE INTO courses (courseCode, courseName, totalStudents) VALUES ('ENG102', 'English Literature', 30)`);
});

// Routes
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, password], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row) {
      res.json({ user: row });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });
});

app.post('/register', (req, res) => {
  const { username, password, role } = req.body;
  db.run('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, password, role], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.post('/change-password', (req, res) => {
  const { username, currentPassword, newPassword } = req.body;
  db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, currentPassword], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row) {
      db.run('UPDATE users SET password = ? WHERE username = ?', [newPassword, username], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Password updated successfully' });
      });
    } else {
      res.status(401).json({ error: 'Current password is incorrect' });
    }
  });
});

app.get('/courses', (req, res) => {
  const search = req.query.search || '';
  let query = 'SELECT * FROM courses';
  let params = [];
  if (search) {
    query += ' WHERE courseCode LIKE ? OR courseName LIKE ?';
    params = [`%${search}%`, `%${search}%`];
  }
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/courses', (req, res) => {
  const { courseCode, courseName, totalStudents } = req.body;
  db.run('INSERT INTO courses (courseCode, courseName, totalStudents) VALUES (?, ?, ?)', [courseCode, courseName, totalStudents], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.post('/reports', (req, res) => {
  const { facultyName, className, weekOfReporting, dateOfLecture, courseCode, lecturerName, actualStudentsPresent, totalRegisteredStudents, venue, scheduledTime, topicTaught, learningOutcomes, recommendations } = req.body;
  db.run('INSERT INTO reports (facultyName, className, weekOfReporting, dateOfLecture, courseCode, lecturerName, actualStudentsPresent, totalRegisteredStudents, venue, scheduledTime, topicTaught, learningOutcomes, recommendations) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [facultyName, className, weekOfReporting, dateOfLecture, courseCode, lecturerName, actualStudentsPresent, totalRegisteredStudents, venue, scheduledTime, topicTaught, learningOutcomes, recommendations], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.get('/reports', (req, res) => {
  const search = req.query.search || '';
  let query = 'SELECT * FROM reports';
  let params = [];
  if (search) {
    query += ` WHERE facultyName LIKE ? OR className LIKE ? OR weekOfReporting LIKE ? OR dateOfLecture LIKE ? OR courseCode LIKE ? OR lecturerName LIKE ? OR venue LIKE ? OR topicTaught LIKE ? OR learningOutcomes LIKE ? OR recommendations LIKE ?`;
    params = Array(10).fill(`%${search}%`);
  }
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Endpoint to download reports as Excel
app.get('/reports/download', async (req, res) => {
  db.all('SELECT * FROM reports', [], async (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reports');

    worksheet.columns = [
      { header: 'Faculty Name', key: 'facultyName', width: 20 },
      { header: 'Class Name', key: 'className', width: 20 },
      { header: 'Week of Reporting', key: 'weekOfReporting', width: 20 },
      { header: 'Date of Lecture', key: 'dateOfLecture', width: 15 },
      { header: 'Course Code', key: 'courseCode', width: 15 },
      { header: 'Lecturer Name', key: 'lecturerName', width: 20 },
      { header: 'Actual Students Present', key: 'actualStudentsPresent', width: 10 },
      { header: 'Total Registered Students', key: 'totalRegisteredStudents', width: 10 },
      { header: 'Venue', key: 'venue', width: 20 },
      { header: 'Scheduled Time', key: 'scheduledTime', width: 15 },
      { header: 'Topic Taught', key: 'topicTaught', width: 30 },
      { header: 'Learning Outcomes', key: 'learningOutcomes', width: 30 },
      { header: 'Recommendations', key: 'recommendations', width: 30 },
    ];

    rows.forEach(report => {
      worksheet.addRow(report);
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=reports.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  });
});

app.get('/', (req, res) => {
  res.send('LUCT Reporting App Backend is running');
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

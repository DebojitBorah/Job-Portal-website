const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'jobportal',
  allowPublicKeyRetrieval: true
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'));
  }
});

const upload = multer({ storage: storage });

async function testDB() {
  const connection = await db.getConnection();
  console.log('Connected to MySQL jobportal database!');
  connection.release();
}
testDB();

// GET all jobs
app.get('/api/jobs', async function (req, res) {
  const [rows] = await db.query('SELECT * FROM jobs ORDER BY id DESC');
  const formattedJobs = rows.map(function (job) {
    return {
      id: job.id,
      title: job.title,
      company: job.company,
      Location: job.location,
      salary: job.salary,
      salaryvalue: job.salary_value,
      category: job.category,
      initial: job.title.charAt(0).toUpperCase(),
      dateadded: job.id,
      description: job.description,
      requirements: typeof job.requirements === 'string'
        ? JSON.parse(job.requirements)
        : (job.requirements || ['Strong communication skills'])
    };
  });

  res.json(formattedJobs);
});

// POST a new job (Recruiter)
app.post('/api/jobs', async function (req, res) {
  const title = req.body.title;
  const company = req.body.company;
  const location = req.body.location;
  const rawSalary = req.body.salary;
  const category = req.body.category;
  const description = req.body.description;

  const numericPay = parseInt(String(rawSalary).replace(/[^0-9]/g, ''), 10) || 0;
  const formattedSalary = numericPay > 0
    ? '₹' + numericPay.toLocaleString('en-IN') + '/month'
    : rawSalary;

  const defaultReqs = JSON.stringify([
    'Currently enrolled student or recent graduate',
    'Relevant coursework or project experience'
  ]);

  const [result] = await db.query(
    'INSERT INTO jobs (title, company, location, salary, salary_value, category, description, requirements) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [title, company, location, formattedSalary, numericPay, category, description, defaultReqs]
  );

  res.status(201).json({ message: 'Job published', jobId: result.insertId });
});

// SUBMIT APPLICATION + PDF CV
app.post('/api/apply', upload.single('cv'), async function (req, res) {
  const jobId = req.body.job_id;
  const applicantName = req.body.applicant_name;
  const applicantEmail = req.body.applicant_email;
  const note = req.body.note || '';

  if (!req.file) {
    return res.status(400).json({ error: 'Please upload a PDF resume' });
  }

  const cvPath = '/uploads/' + req.file.filename;
  await db.query(
    'INSERT INTO applications (job_id, applicant_name, applicant_email, cv_path, note) VALUES (?, ?, ?, ?, ?)',
    [jobId, applicantName, applicantEmail, cvPath, note]
  );

  res.status(201).json({ message: 'Application submitted!' });
});

// SIGN UP
app.post('/api/signup', async function (req, res) {
  const fullName = req.body.full_name;
  const email = req.body.email;
  const role = req.body.role;
  const password = req.body.password;

  const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    return res.status(409).json({ error: 'Email is already registered' });
  }

  const hash = await bcrypt.hash(password, 10);
  await db.query(
    'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [fullName, email, hash, role]
  );

  res.status(201).json({ message: 'Account created' });
});

// SIGN IN
app.post('/api/login', async function (req, res) {
  const email = req.body.email;
  const password = req.body.password;

  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  if (rows.length === 0) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = rows[0];
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  res.json({
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role
  });
});

// UPDATE USER NAME (for Edit Company / Edit Profile)
app.put('/api/users/:id', async function (req, res) {
  const userId = req.params.id;
  const fullName = req.body.full_name;

  await db.query('UPDATE users SET full_name = ? WHERE id = ?', [fullName, userId]);
  res.json({ message: 'Profile updated' });
});

// GET student's applied jobs from MySQL (detailed list for profile.html)
app.get('/api/my-applications', async function (req, res) {
  const email = req.query.email;
  const [rows] = await db.query(
    'SELECT applications.id, applications.cv_path, applications.applied_at, jobs.title, jobs.company, jobs.location, jobs.salary FROM applications INNER JOIN jobs ON applications.job_id = jobs.id WHERE applications.applicant_email = ? ORDER BY applications.id DESC',
    [email]
  );
  res.json(rows);
});

// GET job IDs applied to by logged-in user (for index.html job cards)
app.get('/api/applications/my', async function (req, res) {
  const email = req.query.email;
  if (!email) return res.json([]);
  const [rows] = await db.query(
    'SELECT job_id FROM applications WHERE applicant_email = ?',
    [email]
  );
  res.json(rows.map(function (r) { return r.job_id; }));
});

// GET recruiter dashboard data filtered ONLY by this recruiter's company name
app.get('/api/recruiter-dashboard', async function (req, res) {
  const company = req.query.company || '';
  const [jobs] = await db.query(
    'SELECT * FROM jobs WHERE LOWER(company) = LOWER(?) ORDER BY id DESC',
    [company]
  );
  const [applicants] = await db.query(
    'SELECT applications.id, applications.applicant_name, applications.applicant_email, applications.cv_path, jobs.title AS job_title FROM applications INNER JOIN jobs ON applications.job_id = jobs.id WHERE LOWER(jobs.company) = LOWER(?) ORDER BY applications.id DESC',
    [company]
  );
  res.json({ jobs: jobs, applicants: applicants });
});

// Standalone CV upload for Student Profile page
app.post('/api/upload-cv', upload.single('cv'), function (req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'PDF file is required' });
  }
  res.json({
    message: 'CV uploaded!',
    cvPath: '/uploads/' + req.file.filename
  });
});

app.listen(PORT, function () {
  console.log('Server running at http://localhost:' + PORT);
});
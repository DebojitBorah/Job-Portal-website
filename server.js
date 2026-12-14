const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'jobportal',
  allowPublicKeyRetrieval: true
});

async function testDB() {
    const connection = await db.getConnection();
    console.log('Connected to MySQL jobportal database!');
    connection.release();
}
testDB();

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

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${3000}`);
});

app.post('/api/upload-cv', upload.single('cv'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'PDF file is required' });
  }
  res.json({
    message: 'CV uploaded!',
    cvPath: '/uploads/' + req.file.filename
  });
});
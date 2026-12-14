USE jobportal;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('seeker', 'recruiter') NOT NULL DEFAULT 'seeker',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  company VARCHAR(150) NOT NULL,
  location VARCHAR(100) NOT NULL,
  salary VARCHAR(80) NOT NULL,
  salary_value INT NOT NULL DEFAULT 0,
  category VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  requirements JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  applicant_name VARCHAR(100) NOT NULL,
  applicant_email VARCHAR(150) NOT NULL,
  cv_path VARCHAR(255) NOT NULL,
  note TEXT,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

INSERT INTO jobs (title, company, location, salary, salary_value, category, description, requirements) VALUES
('software engineer', 'TechHub', 'Mumbai', '₹70,000/month', 70000, 'Fulltime', 'Build and maintain full-stack web features alongside a fast-moving product team.', '["Strong basics in HTML, CSS, and JavaScript", "Familiarity with Git and databases", "Available for full-time onboarding"]'),
('web developer', 'Amazon', 'Kolkata', '₹40,000/month', 40000, 'Fulltime', 'Develop accessible, responsive frontend interfaces and collaborate with backend engineers on internal merchant tools.', '["Proficiency in modern JavaScript and CSS", "Understanding of REST APIs", "Strong debugging skills"]'),
('ui/ux design intern', 'Flipkart', 'Remote', '₹25,000/month', 25000, 'Internship', 'Assist in creating user-centered designs for web and mobile applications, conducting user research, and collaborating with cross-functional teams.', '["Basic knowledge of design principles and tools", "Ability to create wireframes and prototypes", "Strong communication skills"]'),
('data analyst', 'Google', 'Bangalore', '₹50,000/month', 50000, 'Fulltime', 'Analyze and interpret complex datasets to provide actionable insights for business decisions.', '["Proficiency in SQL and data visualization tools", "Strong analytical and problem-solving skills", "Experience with statistical analysis"]'),
('marketing intern', 'Facebook', 'Remote', '₹20,000/month', 20000, 'Part-time', 'Assist in promoting products and services through various marketing channels and campaigns.', '["Strong written and verbal communication skills", "Familiarity with social media platforms", "Ability to work in a fast-paced environment"]'),
('product manager', 'Microsoft', 'Hyderabad', '₹80,000/month', 80000, 'Fulltime', 'Lead the development and launch of new products, working closely with engineering and design teams.', '["Strong leadership and project management skills", "Experience in agile development methodologies", "Excellent communication and stakeholder management abilities"]'),
('content writer', 'Twitter', 'Chennai', '₹30,000/month', 30000, 'Part-time', 'Create engaging and informative content for various digital platforms and channels.', '["Strong writing and editing skills", "Familiarity with SEO principles", "Ability to research and develop compelling narratives"]');
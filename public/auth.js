const currentUser = JSON.parse(localStorage.getItem('currentUser'));
const currentPage = window.location.pathname.split('/').pop();

// 1. Protect role-specific pages
if (currentPage === 'recruiter.html') {
  if (!currentUser) {
    window.location.href = 'login.html?next=recruiter.html';
  } else if (currentUser.role !== 'recruiter') {
    window.location.href = 'profile.html';
  }
}

if (currentPage === 'profile.html' || currentPage === 'recruiter-profile.html') {
  if (!currentUser) {
    window.location.href = 'login.html';
  } else if (currentPage === 'profile.html' && currentUser.role === 'recruiter') {
    window.location.href = 'recruiter-profile.html';
  } else if (currentPage === 'recruiter-profile.html' && currentUser.role !== 'recruiter') {
    window.location.href = 'profile.html';
  }
}

// 2. Update topbar buttons & profile link on every page
const recruiterBtn = document.querySelector('.employer-button');
const accountBtn = document.querySelector('.account-button');
const navLinks = document.querySelectorAll('.main-nav .nav-link');

let profileLink = null;
for (let i = 0; i < navLinks.length; i++) {
  if (navLinks[i].textContent.trim().toLowerCase() === 'profile') {
    profileLink = navLinks[i];
    break;
  }
}

if (!currentUser) {
  if (recruiterBtn) {
    recruiterBtn.href = 'login.html?next=recruiter.html';
  }
  if (profileLink) {
    profileLink.href = 'login.html';
  }
  if (accountBtn) {
    accountBtn.textContent = 'Sign in';
    accountBtn.href = 'login.html';
  }
} else {
  if (currentUser.role === 'recruiter') {
    if (recruiterBtn) {
      recruiterBtn.style.display = 'inline-flex';
      recruiterBtn.innerHTML = 'Post a Job <span aria-hidden="true">↗</span>';
      recruiterBtn.href = 'recruiter.html';
    }
    if (profileLink) {
      profileLink.href = 'recruiter-profile.html';
    }
  } else {
    if (recruiterBtn) {
      recruiterBtn.style.display = 'none';
    }
    if (profileLink) {
      profileLink.href = 'profile.html';
    }
  }

  if (accountBtn) {
    accountBtn.textContent = 'Sign out';
    accountBtn.href = '#';
    accountBtn.addEventListener('click', function (event) {
      event.preventDefault();
      localStorage.removeItem('currentUser');
      window.location.href = 'index.html';
    });
  }
}

// 3. Recruiter Job Post Form (recruiter.html)
const recruiterForm = document.getElementById('recruiter-job-form');
if (recruiterForm) {
  const companyInput = document.getElementById('company-name');
  if (companyInput && currentUser && currentUser.role === 'recruiter') {
    companyInput.value = currentUser.full_name;
  }

  recruiterForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const jobData = {
      title: document.getElementById('job-title').value,
      company: document.getElementById('company-name').value,
      location: document.getElementById('job-location').value,
      salary: document.getElementById('job-pay').value,
      category: document.getElementById('job-category').value,
      description: document.getElementById('job-desc').value
    };

    const response = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jobData)
    });

    if (response.ok) {
      alert('Job posted successfully!');
      recruiterForm.reset();
      window.location.href = 'recruiter-profile.html';
    }
  });
}

// 4. Sign Up Form (signup.html) - switches Full Name label to Company Name for Recruiters
const signupForm = document.getElementById('signup-form');
if (signupForm) {
  const roleSelect = document.getElementById('signup-role');
  const nameInput = document.getElementById('signup-name');
  const nameLabel = document.querySelector('label[for="signup-name"]');

  if (roleSelect && nameLabel && nameInput) {
    roleSelect.addEventListener('change', function () {
      if (roleSelect.value === 'recruiter') {
        nameLabel.textContent = 'Company Name';
        nameInput.placeholder = 'e.g. Amazon or TechHub';
      } else {
        nameLabel.textContent = 'Full Name';
        nameInput.placeholder = 'Enter your full name';
      }
    });
  }

  signupForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const payload = {
      full_name: nameInput.value,
      email: document.getElementById('signup-email').value,
      role: roleSelect.value,
      password: document.getElementById('signup-password').value
    };

    const response = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      alert(data.error || 'Sign up failed');
      return;
    }

    alert('Account created! Please sign in.');
    window.location.href = 'login.html';
  });
}

// 5. Sign In Form (login.html)
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const payload = {
      email: document.getElementById('login-email').value,
      password: document.getElementById('login-password').value
    };

    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      alert(data.error || 'Sign in failed');
      return;
    }

    localStorage.setItem('currentUser', JSON.stringify(data));

    const params = new URLSearchParams(window.location.search);
    const next = params.get('next');

    if (data.role === 'recruiter') {
      window.location.href = next || 'recruiter-profile.html';
    } else {
      window.location.href = 'profile.html';
    }
  });
}

// 6. Populate Student Profile Page (profile.html)
async function loadStudentProfile() {
  if (currentPage !== 'profile.html' || !currentUser) return;

  const initials = currentUser.full_name.slice(0, 2).toUpperCase();
  document.querySelector('.profile-avatar-lg').textContent = initials;
  document.querySelector('.profile-name').textContent = currentUser.full_name;
  document.querySelector('.profile-sub').textContent = 'Student Account • ' + currentUser.email;

  const infoValues = document.querySelectorAll('.info-value');
  if (infoValues.length > 0) {
    infoValues[0].textContent = currentUser.email;
  }

  const activityList = document.getElementById('student-activity-list');
  const response = await fetch('/api/my-applications?email=' + encodeURIComponent(currentUser.email));
  const applications = await response.json();

  activityList.innerHTML = '';
  if (applications.length === 0) {
    activityList.innerHTML = '<p class="profile-bio">No applications submitted yet. Browse open roles to apply!</p>';
    return;
  }

  for (let i = 0; i < applications.length; i++) {
    const appItem = applications[i];
    const item = document.createElement('div');
    item.className = 'activity-item';
    item.innerHTML =
      '<div>' +
        '<h3 class="activity-title">' + appItem.title + '</h3>' +
        '<p class="activity-meta">' + appItem.company + ' • ' + appItem.location + ' • ' + appItem.salary + '</p>' +
      '</div>' +
      '<span class="status-badge status-applied">Applied</span>';
    activityList.appendChild(item);
  }
}

// 7. Populate Recruiter Profile Page + Working Edit Company Button (recruiter-profile.html)
async function loadRecruiterProfile() {
  if (currentPage !== 'recruiter-profile.html' || !currentUser) return;

  const extraKey = 'companyDetails_' + currentUser.id;
  const savedExtras = JSON.parse(localStorage.getItem(extraKey)) || {
    size: '50–200 employees',
    website: currentUser.full_name.toLowerCase().replace(/\s+/g, '') + '.com',
    bio: 'We hire flexible student interns and fresh graduates for modern engineering and product teams.'
  };

  function renderCompanyHeaderAndInfo() {
    const initials = currentUser.full_name.slice(0, 2).toUpperCase();
    document.getElementById('recruiter-avatar').textContent = initials;
    document.getElementById('recruiter-company-name').textContent = currentUser.full_name;
    document.getElementById('recruiter-sub').textContent = 'Recruiter Account • ' + currentUser.email;

    document.getElementById('info-company-name').textContent = currentUser.full_name;
    document.getElementById('info-work-email').textContent = currentUser.email;
    document.getElementById('info-company-size').textContent = savedExtras.size;
    document.getElementById('info-company-website').textContent = savedExtras.website;
    document.getElementById('company-bio-text').textContent = savedExtras.bio;
  }

  renderCompanyHeaderAndInfo();

  // Wire up Edit Company Modal
  const editBtn = document.getElementById('edit-company-btn');
  const editModal = document.getElementById('edit-company-modal');
  const closeEditBtn = document.getElementById('close-edit-company-btn');
  const editForm = document.getElementById('edit-company-form');

  if (editBtn && editModal && editForm) {
    editBtn.addEventListener('click', function () {
      document.getElementById('edit-company-name-input').value = currentUser.full_name;
      document.getElementById('edit-company-size-input').value = savedExtras.size;
      document.getElementById('edit-company-website-input').value = savedExtras.website;
      document.getElementById('edit-company-bio-input').value = savedExtras.bio;
      editModal.hidden = false;
    });

    closeEditBtn.addEventListener('click', function () {
      editModal.hidden = true;
    });

    editModal.addEventListener('click', function (event) {
      if (event.target === editModal) {
        editModal.hidden = true;
      }
    });

    editForm.addEventListener('submit', async function (event) {
      event.preventDefault();

      const updatedName = document.getElementById('edit-company-name-input').value.trim();
      savedExtras.size = document.getElementById('edit-company-size-input').value.trim() || '50–200 employees';
      savedExtras.website = document.getElementById('edit-company-website-input').value.trim() || 'company.com';
      savedExtras.bio = document.getElementById('edit-company-bio-input').value.trim();

      await fetch('/api/users/' + currentUser.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: updatedName })
      });

      currentUser.full_name = updatedName;
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      localStorage.setItem(extraKey, JSON.stringify(savedExtras));

      editModal.hidden = true;
      loadRecruiterProfile();
    });
  }

  // Fetch ONLY jobs & applicants belonging to this company
  const response = await fetch('/api/recruiter-dashboard?company=' + encodeURIComponent(currentUser.full_name));
  const data = await response.json();

  document.getElementById('metric-jobs').textContent = data.jobs.length < 10 ? '0' + data.jobs.length : data.jobs.length;
  document.getElementById('metric-applicants').textContent = data.applicants.length < 10 ? '0' + data.applicants.length : data.applicants.length;

  const jobsList = document.getElementById('recruiter-jobs-list');
  jobsList.innerHTML = '';
  if (data.jobs.length === 0) {
    jobsList.innerHTML = '<p class="profile-bio">No jobs posted under ' + currentUser.full_name + ' yet. Click "+ Post a job" to create one!</p>';
  } else {
    for (let i = 0; i < data.jobs.length; i++) {
      const job = data.jobs[i];
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML =
        '<div>' +
          '<h3 class="activity-title">' + job.title + '</h3>' +
          '<p class="activity-meta">' + job.location + ' • ' + job.category + ' • ' + job.salary + '</p>' +
        '</div>' +
        '<span class="status-badge status-applied">Active</span>';
      jobsList.appendChild(item);
    }
  }

  const applicantsList = document.getElementById('recent-applicants-list');
  applicantsList.innerHTML = '';
  if (data.applicants.length === 0) {
    applicantsList.innerHTML = '<p class="profile-bio">No student applications received for ' + currentUser.full_name + ' yet.</p>';
  } else {
    for (let i = 0; i < data.applicants.length; i++) {
      const app = data.applicants[i];
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML =
        '<div>' +
          '<h3 class="activity-title">' + app.applicant_name + '</h3>' +
          '<p class="activity-meta">Applied for ' + app.job_title + ' • ' + app.applicant_email + '</p>' +
        '</div>' +
        '<a href="' + app.cv_path + '" target="_blank" class="btn-outline-sm">View resume</a>';
      applicantsList.appendChild(item);
    }
  }
}

loadStudentProfile();
loadRecruiterProfile();
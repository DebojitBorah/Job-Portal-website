// sample data hoi
let allJobs = [];

// website ar current state and additional lets
let currentCategory = "all roles";
let currentsort = "newest";
let displayedCount = 5;
let searchquery = "";
let savedJobIds =  JSON.parse(localStorage.getItem("savedJobs")) || [];
let showSavedOnly = false;
let appliedJobIds = JSON.parse(localStorage.getItem("appliedJobs")) || [];
let activeModalJob = null;

// Dom load
let jobSearchInput = document.getElementById("job-search");
let searchButton = document.getElementById("search-btn");
let listingCount = document.querySelector(".listings-count");
let sortSelect = document.getElementById("sort-select");
let filterPills = document.querySelectorAll(".filter-pill");
let pillCount = document.querySelector(".pill-count");
let savedFilterBtn = document.querySelector(".saved-filter-btn");
let jobListContainer = document.getElementById("job-list-container");
let loadMoreBtn = document.getElementById("load-more-btn");

const modalOverlay = document.getElementById("job-modal-overlay");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalDetailsView = document.getElementById("modal-details-view");
const jobApplyForm = document.getElementById("job-apply-form");
const modalSuccessView = document.getElementById("modal-success-view");
const modalApplyBtn = document.getElementById("modal-apply-btn");
const modalBackBtn = document.getElementById("modal-back-btn");
const modalDoneBtn = document.getElementById("modal-done-btn");


// category filter js
for (let i = 0; i < filterPills.length; i++) {
    const pill = filterPills[i];

    pill.addEventListener("click", function () {

        //remove active class from all filter
        for (let j = 0; j < filterPills.length; j++) {
            filterPills[j].classList.remove("active");
        }

        //add active class to the clicked filter
        pill.classList.add("active");
        const pillContent = pill.textContent.trim().toLowerCase();
        if (pillContent.includes("all roles")) {
            currentCategory = "all roles";
        } else {
            currentCategory = pillContent;
        }

        RenderJobListings();
    });
}
//sort select js
sortSelect.addEventListener("change", function () {
    currentsort = sortSelect.value;
    RenderJobListings();
});
// search button js
searchButton.addEventListener("click", function () {
    searchquery = jobSearchInput.value.trim().toLowerCase();
    RenderJobListings();
});

jobSearchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchButton.click();
    }
});

jobSearchInput.addEventListener("input", function () {
    if (jobSearchInput.value.trim() === "") {
        searchquery = "";
        RenderJobListings();
    }
});

// saved filter button js
savedFilterBtn.addEventListener("click", function () {
    showSavedOnly = !showSavedOnly;
    savedFilterBtn.classList.toggle("active", showSavedOnly);
    RenderJobListings();
});

// Load more buttn js
loadMoreBtn.addEventListener("click", function () {
    displayedCount += 5;
    RenderJobListings();
});

function RenderJobListings() {
    jobListContainer.innerHTML = "";

    let sortedJobs = allJobs.slice(); // Create a copy of the allJobs array for sorting
    if (currentsort === "newest") {
        sortedJobs.sort(function (a, b) {
            return b.dateadded - a.dateadded;
        });
    }

    if (currentsort === "pay") {
        sortedJobs.sort(function (a, b) {
            return b.salaryvalue - a.salaryvalue;
        });
    }

    if (currentsort === "title") {
        sortedJobs.sort(function (a, b) {
            return a.title.localeCompare(b.title);
        });
    }

    let matchingJobsCount = 0; // matching jobs counter initialization

    // creating the loop
    for (let i = 0; i < sortedJobs.length; i++) {
        const job = sortedJobs[i];

        //checking the current category filter 
        const jobCategory = job.category.toLowerCase();
        if (currentCategory !== "all roles" && jobCategory !== currentCategory) {
            continue;
        }

        //checking the search query
        const title = job.title.toLowerCase();
        const companyName = job.company.toLocaleLowerCase();
        const location = job.Location.toLowerCase();

        if (searchquery !== "" && title.includes(searchquery) === false && companyName.includes(searchquery) === false && location.includes(searchquery) === false) {
            continue;
        }
        // checking the saved filter
        if (showSavedOnly && savedJobIds.includes(job.id) === false) {
            continue;
        }

        matchingJobsCount++; // increment the matching jobs counter

        if (matchingJobsCount > displayedCount) {
            continue; // skip rendering if the matching jobs exceed the displayed count
        }
        //creating the jobcard container
        const card = document.createElement("div");
        card.className = "job-card";
        // checking if the job is saved
        const isSaved = savedJobIds.includes(job.id);
        const hearticon = isSaved ? "♥" : "♡";
        const savedClass = isSaved ? " saved" : "";

        // checking if the job is applied
        const isApplied = appliedJobIds.includes(job.id);
        const viewBtnText = isApplied ? "✓ Applied" : "View role";
        const viewBtnClass = isApplied ? "view-role-btn applied" : "view-role-btn";

        //creating the jobcard content
        card.innerHTML =
            '<div class="job-left">' +
            '<div class="company-avatar avatar-' + job.id + '">' + job.initial + '</div>' +
            '<div class="job-info">' +
            '<h3 class="job-role">' + job.title + '</h3>' +
            '<p class="job-company">' + job.company + '</p>' +
            '</div>' +
            '</div>' +
            '<div class="job-details">' +
            '<div class="detail-group">' +
            '<span class="detail-label">LOCATION</span>' +
            '<span class="detail-value">' + job.Location + '</span>' +
            '</div>' +
            '<div class ="detail-group">' +
            '<span class="detail-label">PAY</span>' +
            '<span class="detail-value">' + job.salary + '</span>' +
            '</div>' +
            '<div class="detail-group">' +
            '<span class="detail-label">CATEGORY</span>' +
            '<span class="schedule-tag">' + job.category + '</span>' +
            '</div>' +
            '</div>' +
            '<div class="job-actions">' +
            '<button type="button" class="heart-btn' + savedClass + '" aria-label="Save job">' + hearticon + '</button>' +
            '<button type="button" class="' + viewBtnClass + '">' + viewBtnText + '</button>' +
            '</div>';

        const heartBtn = card.querySelector(".heart-btn");
        heartBtn.addEventListener("click", function () {
            const index = savedJobIds.indexOf(job.id);
            if (index < 0) {
                savedJobIds.push(job.id); // add to saved
            } else {
                savedJobIds.splice(index, 1);  //remove from saved
            }
            localStorage.setItem("savedJobs", JSON.stringify(savedJobIds));
            RenderJobListings();
        });

        const viewRoleBtn = card.querySelector(".view-role-btn");
        viewRoleBtn.addEventListener("click", function () {
            openJobModal(job);
        });

        jobListContainer.appendChild(card);
    }

    if (matchingJobsCount === 0) {
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-message";

        if (showSavedOnly && savedJobIds.length === 0) {
            emptyMessage.innerHTML = '<h3>You have no saved jobs</h3>' +
                                     '<p>Click the heart icon on a job to save it for later.</p>';
        } else {
            emptyMessage.innerHTML = '<h3>No Matching Jobs Found</h3>' +
                                     '<p>Try adjusting your search or filter criteria.</p>';
        }
        jobListContainer.appendChild(emptyMessage);
    }

    // update the listing count
    if (listingCount) {
        if (matchingJobsCount < 10) {
            listingCount.textContent = "0" + matchingJobsCount;
        } else {
            listingCount.textContent = matchingJobsCount;
        }
    }

    if (matchingJobsCount > displayedCount) {
        loadMoreBtn.style.display = "inline-flex";
    } else {
        loadMoreBtn.style.display = "none";
    }
}

function openJobModal(job) {
    activeModalJob = job;

    // filling the company avatar, company name, and job title
    const modalAvatar = document.getElementById("modal-avatar");
    modalAvatar.textContent = job.initial;
    modalAvatar.className = "company-avatar avatar-" + job.id;

    document.getElementById("modal-company").textContent = job.company;
    document.getElementById("modal-title").textContent = job.title;

    document.getElementById("modal-description").textContent = job.description || "Join " + job.company + " as a " + job.title + " and gain hands-on experience.";
    document.getElementById("modal-location").textContent = job.Location;
    document.getElementById("modal-salary").textContent = job.salary;
    document.getElementById("modal-category").textContent = job.category;

    // requirements list
    const reqList = document.getElementById("modal-requirements");
    reqList.innerHTML = "";
    const reqs = job.requirements || ["Currently enrolled college student", "Good communication and teamwork skills"];
    for (let i = 0; i < reqs.length; i++) {
        const li = document.createElement("li");
        li.textContent = reqs[i];
        reqList.appendChild(li);
    }

    // 3. Disable Apply button if already applied
    if (appliedJobIds.includes(job.id)) {
        modalApplyBtn.textContent = "✓ Already Applied";
        modalApplyBtn.disabled = true;
    } else {
        modalApplyBtn.textContent = "Apply now";
        modalApplyBtn.disabled = false;
    }

    // Auto-fill logged-in student's name and email
    const savedUser = JSON.parse(localStorage.getItem("currentUser"));
    if (savedUser) {
        document.getElementById("applicant-name").value = savedUser.full_name;
        document.getElementById("applicant-email").value = savedUser.email;
    }

    // 4. Show Step 1 and unhide the overlay
    modalDetailsView.hidden = false;
    jobApplyForm.hidden = true;
    modalSuccessView.hidden = true;
    modalOverlay.hidden = false;
}

// Switch Step 1 (Details) -> Step 2 (Application Form)
modalApplyBtn.addEventListener("click", function () {
    modalDetailsView.hidden = true;
    jobApplyForm.hidden = false;
});

// Switch Step 2 (Application Form) -> Step 1 (Details)
modalBackBtn.addEventListener("click", function () {
    jobApplyForm.hidden = true;
    modalDetailsView.hidden = false;
});

// Submit Step 2 -> Step 3 (Save to MySQL + uploads/ folder)
jobApplyForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = new FormData();
    formData.append("job_id", activeModalJob.id);
    formData.append("applicant_name", document.getElementById("applicant-name").value);
    formData.append("applicant_email", document.getElementById("applicant-email").value);
    formData.append("cv", document.getElementById("applicant-cv").files[0]);
    formData.append("note", document.getElementById("applicant-note").value);

    const response = await fetch("/api/apply", {
        method: "POST",
        body: formData
    });

    if (!response.ok) {
        alert("Failed to submit application.");
        return;
    }

    if (activeModalJob && !appliedJobIds.includes(activeModalJob.id)) {
        appliedJobIds.push(activeModalJob.id);
        localStorage.setItem("appliedJobs", JSON.stringify(appliedJobIds));
    }

    document.getElementById("modal-success-text").textContent =
        "Your application and CV for " + activeModalJob.title + " at " + activeModalJob.company + " have been received.";

    jobApplyForm.reset();
    jobApplyForm.hidden = true;
    modalSuccessView.hidden = false;

    RenderJobListings(); // Updates the card button to "✓ Applied"
});

// Close controls (X button, Done button, outside backdrop click, Escape key)
function closeJobModal() {
    modalOverlay.hidden = true;
}

closeModalBtn.addEventListener("click", closeJobModal);
modalDoneBtn.addEventListener("click", closeJobModal);

modalOverlay.addEventListener("click", function (event) {
    if (event.target === modalOverlay) {
        closeJobModal();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modalOverlay.hidden) {
        closeJobModal();
    }
});

async function loadJobs() {
    const response = await fetch('/api/jobs');
    allJobs = await response.json();
    RenderJobListings();
}

loadJobs();
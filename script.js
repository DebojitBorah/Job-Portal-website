// sample data hoi
const allJobs = [
    {
        id: 1,
        title: "software engineer",
        company: "TechHub",
        Location: "Mumbai",
        salary: "₹70,000/month",
        category: "Fulltime",
        salaryvalue: 70000,
        initial: "S",
        dateadded: 1,
        description: "Build and maintain full-stack web features alongside a fast-moving product team.",
        requirements: ["Strong basics in HTML, CSS, and JavaScript", "Familiarity with Git and databases", "Available for full-time onboarding"]
    },
    {
        id: 2,
        title: "web developer",
        company: "Amazon",
        Location: "Kolkata",
        salary: "₹40,000/month",
        category: "Fulltime",
        salaryvalue: 40000,
        initial: "W",
        dateadded: 3,
        description: "Develop accessible, responsive frontend interfaces and collaborate with backend engineers on internal merchant tools.",
        requirements: ["Proficiency in modern JavaScript and CSS", "Understanding of REST APIs", "Strong debugging skills"]
    },
    {
        id: 3,
        title: "ui/ux design intern",
        company: "Flipkart",
        Location: "Remote",
        salary: "₹25,000/month",
        category: "Internship",
        salaryvalue: 25000,
        initial: "U",
        dateadded: 4,
        description: "Assist in creating user-centered designs for web and mobile applications, conducting user research, and collaborating with cross-functional teams.",
        requirements: ["Basic knowledge of design principles and tools", "Ability to create wireframes and prototypes", "Strong communication skills"]
    },
    {
        id: 4,
        title: "data analyst",
        company: "Google",
        Location: "Bangalore",
        salary: "₹50,000/month",
        category: "Fulltime",
        salaryvalue: 50000,
        initial: "D",
        dateadded: 5,
        description: "Analyze and interpret complex datasets to provide actionable insights for business decisions.",
        requirements: ["Proficiency in SQL and data visualization tools", "Strong analytical and problem-solving skills", "Experience with statistical analysis"]
    },
    {
        id: 5,
        title: "marketing intern",
        company: "Facebook",
        Location: "Remote",
        salary: "₹20,000/month",
        category: "Part-time",
        salaryvalue: 20000,
        initial: "M",
        dateadded: 6,
        description: "Assist in promoting products and services through various marketing channels and campaigns.",
        requirements: ["Strong written and verbal communication skills", "Familiarity with social media platforms", "Ability to work in a fast-paced environment"]
    },
    {
        id: 6,
        title: "product manager",
        company: "Microsoft",
        Location: "Hyderabad",
        salary: "₹80,000/month",
        category: "Fulltime",
        salaryvalue: 80000,
        initial: "P",
        dateadded: 7,
        description: "Lead the development and launch of new products, working closely with engineering and design teams.",
        requirements: ["Strong leadership and project management skills", "Experience in agile development methodologies", "Excellent communication and stakeholder management abilities"]
    },
    {
        id: 7,
        title: "content writer",
        company: "Twitter",
         Location: "Chennai",
         salary: "₹30,000/month",
         category: "Part-time",
         salaryvalue: 30000,
         initial: "C",
         colorbg: "white",
         colortext: "#09f3f3",
         dateadded: 8,
         description: "Create engaging and informative content for various digital platforms and channels.",
         requirements: ["Strong writing and editing skills", "Familiarity with SEO principles", "Ability to research and develop compelling narratives"]
    },
];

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
const modalDoneBtn = document.getElementById("modal-done-btn")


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
        })
    }

    if (currentsort === "pay") {
        sortedJobs.sort(function (a, b) {
            return b.salaryvalue - a.salaryvalue;
        })
    }

    if (currentsort === "title") {
        sortedJobs.sort(function (a, b) {
            return a.title.localeCompare(b.title);
        })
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

    if(matchingJobsCount === 0) {
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-message";

        if(showSavedOnly && savedJobIds.length === 0){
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

// Submit Step 2 -> Step 3 (Confirmation)
jobApplyForm.addEventListener("submit", function (event) {
    event.preventDefault();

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

RenderJobListings();
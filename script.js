// sample data hoi
const allJobs = [
    { id: 1, title: "software engineer", company: "TechHub", Location: "Mumbai", salary: "₹70,000/month", category : "fulltime", salaryvalue: 70000, initial: "S", colorbg: "white", colortext: "#d9534f", dateadded: 1 },
    { id: 2, title: "web developer", company: "Amazon", Location: "Kolkata", salary: "₹40,000/month", category: "fulltime", salaryvalue: 40000, initial: "W", colorbg: "white", colortext: "#0288d1", dateadded: 3 }
];

// website ar current state (what the user has selected)
let currentCategory = "all roles";
let currentsort = "recommended";
let displayedCount = 5;
let searchquery = "";

// Dom load
let jobSearchInput = document.getElementById("job-search");
let searchButton = document.getElementById("search-btn");
let listingCount = document.querySelector(".listings-count");
let sortSelect = document.getElementById("sort-select");
let filterPills = document.querySelectorAll(".filter-pill");
let pillCount= document.querySelector(".pill-count");
let savedFilterBtn = document.querySelector(".saved-filter-btn");
let jobListContainer = document.getElementById("job-list-container");
let loadMoreBtn = document.getElementById("load-more-btn");


function RenderJobListings() {
    jobListContainer.innerHTML = "";
    // creating the loop
    for (i =0 ; i < allJobs.length; i++) {
        const job = allJobs[i];

        //creating the jobcard container
        const card = document.createElement("div");
        card.className = "job-card";

        //creating the jobcard content
        card.innerHTML = 
                '<div class="job-left">' +
                    '<div class="company-avatar avatar-' + job.id + '">' + job.initial + '</div>' +
                    '<div class="job-info">' +
                        '<h3 class="job-role">' + job.title + '</h3>' +
                        '<p class=job-company>' + job.company + '</p>' +
                    '</div>' +
                '</div>' +
                '<div class="job-details">' +
                    '<div class="detail-group">' +
                        '<span class="detail-label">LOCATION</span>' +
                        '<span class="detail-value">' + job.Location + '</span>' +
                    '</div>' +
                    '<div class ="deatil-group">' +
                        '<span class="detail-label">PAY</span>' +
                        '<span class="detail-value">' + job.salary + '</span>' +
                    '</div>' +
                    '<div class=detail-group>' +
                        '<span class="detail-label">CATEGORY</span>' +
                        '<span class="schedule-tag">' + job.category + '</span>' +
                    '</div>' +
                '</div>' +
                '<div class="job-actions">' +
                    '<button type="button" class="heart-btn" aria-label="Save job">♡</button>' +
                    '<a href="job-detail.html?id=' + job.id + '" class="view-role-btn">View role</a>' +
                '</div>';

        jobListContainer.appendChild(card);
    }
}

RenderJobListings();
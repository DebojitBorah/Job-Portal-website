// sample data hoi
const allJobs = [
    { id: 1, title: "software engineer", company: "TechHub", Location: "Mumbai", salary: "₹70,000/month", category : "fulltime", salaryvalue: 70000, initial: "S", colorbg: "white", colortext: "#d9534f", dateadded: 1 },
    { id: 2, title: "web developer", company: "Amazon", Location: "Kolkata", salary: "₹40,000/month", category: "fulltime", salaryvalue: 40000, initial: "W", colorbg: "white", colortext: "#0288d1", dateadded: 3 },
    { id: 3, title: "ui/ux design intern", company: "Flipkart", Location: "Remote", salary: "₹25,000/month", category: "Internship", salaryvalue: 25000, initial: "U", colorbg: "white", colortext: "#d604e1", dateadded: 4},
];

// website ar current state (what the user has selected)
let currentCategory = "all roles";
let currentsort = "newest";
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


// category filter js
for(let i = 0; i<filterPills.length; i++) {
    const pill = filterPills[i];

    pill.addEventListener("click", function(){

        //remove active class from all filter
        for(let j = 0; j<filterPills.length; j++) {
            filterPills[j].classList.remove("active");
        }

        //add active class to the clicked filter
        pill.classList.add("active");
        const pillContent = pill.textContent.trim().toLowerCase();
        if (pillContent.includes("all roles")) {
            currentCategory = "all roles";
        } else{
            currentCategory = pillContent;
        }

        RenderJobListings();
    });
}

sortSelect.addEventListener("change", function() {
    currentsort = sortSelect.value;
    RenderJobListings();
});

searchButton.addEventListener("click", function() {
    searchquery = jobSearchInput.value.trim().toLowerCase();
    RenderJobListings();
});

jobSearchInput.addEventListener("keydown", function(event) {
    if(event.key === "Enter") {
        searchButton.click();
    }
});

jobSearchInput.addEventListener("input", function() {
    if (jobSearchInput.value.trim() === "") {
        searchquery = "";
        RenderJobListings();
    } 
});

function RenderJobListings() {
    jobListContainer.innerHTML = "";

    let sortedJobs = allJobs.slice(); // Create a copy of the allJobs array for sorting
    if( currentsort === "newest") {
        sortedJobs.sort( function(a,b) {
            return b.dateadded - a.dateadded;
        })
    }

    if( currentsort === "pay") {
        sortedJobs.sort( function(a,b) {
            return b.salaryvalue - a.salaryvalue;
        })
    }

    if( currentsort === "title") {
        sortedJobs.sort( function(a,b) {
            return a.title.localeCompare(b.title);
        })
    }
    // creating the loop
    for (let i = 0 ; i < sortedJobs.length; i++) {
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

        if (searchquery !== "" && title.includes(searchquery) === false && companyName.includes(searchquery) === false && location.includes(searchquery) === false){
            continue;
        }

        //creating the jobcard container
        const card = document.createElement("div");
        card.className = "job-card";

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
                    '<button type="button" class="heart-btn" aria-label="Save job">♡</button>' +
                    '<a href="job-detail.html" id=' + job.id + '" class="view-role-btn">View role</a>' +
                '</div>';

        jobListContainer.appendChild(card);
    }
    // Count how many cards were rendered
    const renderedCardsCount = jobListContainer.children.length;

    if (listingCount) {
        if (renderedCardsCount < 10) {
            listingCount.textContent = "0" + renderedCardsCount;
        } else {
            listingCount.textContent = renderedCardsCount;
        }
    }
}

RenderJobListings();
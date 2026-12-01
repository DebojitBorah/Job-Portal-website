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

console.log(jobListContainer, searchButton, filterPills.length);

function RenderJobListings() {
    
};
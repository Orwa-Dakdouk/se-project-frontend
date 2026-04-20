const API_BASE_URL = "http://127.0.0.1:8000";

document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const rawRole = localStorage.getItem('role');
    const username = localStorage.getItem('username');

    if (!token) { window.location.href = "/"; return; }

    const role = rawRole ? rawRole.toLowerCase().trim() : "";
    const nameSpan = document.getElementById('user-display-name');
    if (nameSpan) nameSpan.textContent = username;

    if (role === 'student') {
        document.getElementById('student-section').style.display = 'block';
        loadStudentFeed(); 
    } else if (role === 'company') {
        document.getElementById('company-section').style.display = 'block';
        loadMyPosts(); 
    }
});

function handleLogout() {
    localStorage.clear();
    window.location.href = "/";
}

// --- MODAL CONTROLS ---
function openPostModal() {
    document.getElementById('post-modal').style.display = 'flex';
}

function closePostModal() {
    document.getElementById('post-modal').style.display = 'none';
}

// --- COMPANY FUNCTIONS ---
async function callPost() {
    const token = localStorage.getItem('token');
    const title = document.getElementById('opp-title').value;
    const description = document.getElementById('opp-desc').value;
    const type = document.getElementById('opp-type').value;

    if (!title || !description) {
        alert("Please fill in all fields.");
        return;
    }

    const payload = {
        title: title,
        description: description,
        type: type,
        is_open: true
    };

    try {
        const res = await fetch(`${API_BASE_URL}/opportunities/`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            alert("Opportunity posted!");
            closePostModal();
            loadMyPosts();
            // Reset fields
            document.getElementById('opp-title').value = "";
            document.getElementById('opp-desc').value = "";
        } else {
            alert("Error posting opportunity.");
        }
    } catch (err) { console.error(err); }
}

async function loadMyPosts() {
    const token = localStorage.getItem('token');
    const list = document.getElementById('my-posts-list');
    const res = await fetch(`${API_BASE_URL}/opportunities/my-posts`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
        const posts = await res.json();
        list.innerHTML = posts.map(post => `
            <div class="action-card" style="text-align: left; cursor: default; border-left: 4px solid #007bff;">
                <span class="type-badge">${post.type.toUpperCase()}</span>
                <div style="display:flex; justify-content: space-between;">
                    <h3>${post.title}</h3>
                    <button onclick="deletePost(${post.id})" style="background:none; border:none; color:red; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                </div>
                <button onclick="window.location.href='/view/review-applicants?id=${post.id}'" style="margin-top:15px; width:100%; padding:10px; background:#333; color:white; border:none; border-radius:5px; cursor:pointer;">
                    Review Applicants
                </button>
            </div>
        `).join('');
    }
}

async function deletePost(id) {
    if(!confirm("Are you sure you want to delete this post?")) return;
    await fetch(`${API_BASE_URL}/opportunities/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    loadMyPosts();
}

// --- STUDENT FUNCTIONS ---
async function loadStudentFeed(searchTerm = "") {
    const token = localStorage.getItem('token');
    const feed = document.getElementById('student-opportunity-feed');
    
    // Using 'search' as the parameter to match the logic we discussed for opportunities.py
    const url = searchTerm 
        ? `${API_BASE_URL}/opportunities/feed?search=${encodeURIComponent(searchTerm)}` 
        : `${API_BASE_URL}/opportunities/feed`;

    try {
        const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) {
            const jobs = await res.json();
            if (jobs.length === 0) {
                feed.innerHTML = "<p style='grid-column: 1/-1; text-align:center;'>No opportunities found.</p>";
                return;
            }
            feed.innerHTML = jobs.map(job => `
                <div class="action-card" style="text-align: left; cursor: default; border-top: 5px solid #28a745;">
                    <span class="type-badge">${job.type.toUpperCase()}</span>
                    <small><b>${job.company_name}</b></small>
                    <h3 style="margin-top:5px;">${job.title}</h3>
                    <p style="font-size:0.9rem; color:#555;">${job.description}</p>
                    <button onclick="applyNow(${job.id})" style="width:100%; margin-top:15px; padding:10px; background:#007bff; color:white; border:none; border-radius:5px; cursor:pointer;">Apply Now</button>
                </div>
            `).join('');
        }
    } catch (err) { console.error(err); }
}

async function applyNow(id) {
    const res = await fetch(`${API_BASE_URL}/applications/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ opportunity_id: id, cover_letter: "Interested." })
    });
    if (res.ok) alert("Application sent!");
    else alert("Error: Already applied or profile incomplete.");
}
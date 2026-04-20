// 1. Configuration
const API_BASE_URL = "http://127.0.0.1:8000";

/**
 * On Page Load: 
 * 1. Check for authentication
 * 2. Fetch the current company profile data and fill the form
 */
document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    
    // Safety check: if no token, kick back to login
    if (!token) {
        window.location.href = "/";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/company/profile`, {
            method: 'GET',
            headers: { 
                'Authorization': `Bearer ${token}` 
            }
        });

        if (response.ok) {
            const data = await response.json();
            
            // Fill the form fields with data from the backend
            // Using optional chaining or checks to ensure elements exist
            if (document.getElementById('set-name')) 
                document.getElementById('set-name').value = data.company_name || "";
            
            if (document.getElementById('set-location')) 
                document.getElementById('set-location').value = data.location || "";
            
            if (document.getElementById('set-website')) 
                document.getElementById('set-website').value = data.website || "";
            
            if (document.getElementById('set-bio')) 
                document.getElementById('set-bio').value = data.bio || "";
                
            console.log("Profile loaded successfully.");
        } else {
            console.warn("Could not fetch profile. Status:", response.status);
        }
    } catch (err) {
        console.error("Error connecting to server:", err);
    }
});

/**
 * Function: updateSettings
 * Called when the user clicks "Save Changes"
 */
async function updateSettings() {
    const token = localStorage.getItem('token');
    
    // 1. Gather data from inputs
    const payload = {
        company_name: document.getElementById('set-name').value.trim(),
        location: document.getElementById('set-location').value.trim(),
        website: document.getElementById('set-website').value.trim(),
        bio: document.getElementById('set-bio').value.trim()
    };

    // Basic validation
    if (!payload.company_name) {
        alert("Company Name is required.");
        return;
    }

    try {
        // 2. Send PATCH request to the backend
        const response = await fetch(`${API_BASE_URL}/company/profile`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert("✅ Settings updated successfully!");
            // 3. Redirect back to the dashboard
            window.location.href = "/view/company-dashboard";
        } else {
            const errorData = await response.json();
            alert("❌ Update failed: " + (errorData.detail || "Server error"));
        }
    } catch (err) {
        console.error("Network error during update:", err);
        alert("Could not connect to the server. Please try again.");
    }
}
const API_BASE_URL = "http://127.0.0.1:8000";

function showStatus(message, isError = false) {
    const statusBox = document.getElementById('status-message');
    if (statusBox) {
        statusBox.textContent = message;
        statusBox.style.display = 'block';
        statusBox.style.backgroundColor = isError ? '#f8d7da' : '#d4edda';
        statusBox.style.color = isError ? '#721c24' : '#155724';
    } else {
        alert(message); 
    }
}

const loginForm = document.getElementById('login-form');

if (loginForm) {
    console.log("✅ Checkpoint 1: Login form found in HTML.");

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        console.log("✅ Checkpoint 2: Submit button clicked, default prevented.");

        const formData = new URLSearchParams();
        const userField = document.getElementById('login-username');
        const passField = document.getElementById('login-password');

        if (!userField || !passField) {
            console.error("❌ ERROR: Could not find username or password input fields!");
            return;
        }

        formData.append('username', userField.value);
        formData.append('password', passField.value);

        console.log("✅ Checkpoint 3: Data collected. Starting fetch to:", `${API_BASE_URL}/auth/login`);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData
            });

            console.log("✅ Checkpoint 4: Server responded with status:", response.status);
            
            const data = await response.json();
            console.log("✅ Checkpoint 5: Data received from server:", data);

            if (response.ok) {
                if (data.role) {
                    const cleanRole = data.role.toLowerCase().trim();
                    
                    localStorage.setItem('token', data.access_token);
                    localStorage.setItem('role', cleanRole);
                    localStorage.setItem('username', data.username);

                    console.log("✅ Checkpoint 6: LocalStorage set. Token length:", data.access_token.length);

                    setTimeout(() => {
                        console.log("✅ Checkpoint 7: Redirecting to:", cleanRole);
                        if (cleanRole === 'student') {
                            window.location.href = '/view/student-dashboard';
                        } else if (cleanRole === 'company') {
                            window.location.href = '/view/company-dashboard';
                        }
                    }, 300); 
                } else {
                    console.error("❌ ERROR: Role missing in response data.");
                    showStatus("Login error: Role missing.", true);
                }
            } else {
                console.warn("⚠️ Login failed according to server:", data.detail);
                showStatus(data.detail || "Login failed", true);
            }
        } catch (error) {
            console.error("❌ Checkpoint 8: FETCH CRASHED!", error);
            showStatus("Connection error. Is the server running?", true);
        }
    });
} else {
    console.error("❌ ERROR: Could not find element with id='login-form'");
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userData = {
            username: document.getElementById('reg-username').value,
            email: document.getElementById('reg-email').value,
            password: document.getElementById('reg-password').value,
            role: document.getElementById('reg-role').value.toLowerCase().trim()
        };

        try {
            const response = await fetch(`${API_BASE_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            const data = await response.json();
            if (response.ok) {
                showStatus("Success! Check email for verification.", false);
                registerForm.reset();
            } else {
                showStatus(data.detail || "Signup failed", true);
            }
        } catch (error) {
            showStatus("Connection error during signup.", true);
        }
    });
}

function logout() {
    localStorage.clear();
    window.location.href = "/";
}
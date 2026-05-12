document.addEventListener('DOMContentLoaded', () => {
    
    // Login Form Handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        // If already logged in, redirect
        const token = getAuthToken();
        const user = getUserInfo();
        if (token && user) {
            redirectBasedOnRole(user.role);
        }

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;
            const btn = document.getElementById('loginBtn');
            
            try {
                btn.textContent = 'Signing in...';
                btn.disabled = true;
                
                const data = await api.login({ email, password, role });
                
                // Save to localStorage
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                showAlert('loginAlert', 'Login successful! Redirecting...', 'success');
                
                setTimeout(() => {
                    redirectBasedOnRole(data.user.role);
                }, 1000);
                
            } catch (error) {
                showAlert('loginAlert', error.message, 'danger');
                btn.textContent = 'Sign In';
                btn.disabled = false;
            }
        });
    }

    // Register Form Handler
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const role = document.getElementById('role').value;
            
            if (password !== confirmPassword) {
                return showAlert('registerAlert', 'Passwords do not match', 'danger');
            }
            
            const btn = document.getElementById('registerBtn');
            
            try {
                btn.textContent = 'Registering...';
                btn.disabled = true;
                
                const data = await api.register({ name, email, phone, password, role });
                
                // Save to localStorage
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                showAlert('registerAlert', 'Registration successful! Redirecting...', 'success');
                
                setTimeout(() => {
                    redirectBasedOnRole(data.user.role);
                }, 1000);
                
            } catch (error) {
                showAlert('registerAlert', error.message, 'danger');
                btn.textContent = 'Register';
                btn.disabled = false;
            }
        });
    }
});

function redirectBasedOnRole(role) {
    if (['panchayat_admin', 'district_admin', 'super_admin'].includes(role)) {
        window.location.href = '/admin-dashboard.html';
    } else if (['department_official', 'ward_member'].includes(role)) {
        window.location.href = '/official-dashboard.html';
    } else {
        window.location.href = '/user-dashboard.html';
    }
}

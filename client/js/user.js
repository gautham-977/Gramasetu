document.addEventListener('DOMContentLoaded', () => {
    // Check Authentication
    const token = getAuthToken();
    const user = getUserInfo();

    if (!token || !user || user.role !== 'citizen') {
        window.location.href = '/index.html';
        return;
    }

    // Set UI Details
    document.getElementById('welcomeMessage').textContent = `Welcome, ${user.name}`;
    document.getElementById('userAvatar').textContent = user.name.charAt(0).toUpperCase();

    // Handle Form Submission
    const form = document.getElementById('complaintForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('submitBtn');
        
        try {
            btn.textContent = 'Submitting...';
            btn.disabled = true;

            const formData = new FormData(form);
            
            await api.createComplaint(formData, token);
            
            showAlert('complaintAlert', 'Complaint submitted successfully!', 'success');
            form.reset();
            
            // Switch to complaints tab
            setTimeout(() => {
                document.querySelector('.tab[onclick="switchTab(\'my-complaints\')"]').click();
            }, 1500);

        } catch (error) {
            showAlert('complaintAlert', error.message, 'danger');
        } finally {
            btn.textContent = 'Submit Complaint';
            btn.disabled = false;
        }
    });

    // Load complaints initially
    loadMyComplaints();
});

async function loadMyComplaints() {
    const token = getAuthToken();
    const container = document.getElementById('complaintsList');
    
    try {
        container.innerHTML = '<p>Loading complaints...</p>';
        const response = await api.getComplaints(token);
        
        if (response.data.length === 0) {
            container.innerHTML = '<div class="glass-panel" style="padding:2rem;text-align:center;"><p>You have not registered any complaints yet.</p></div>';
            return;
        }

        container.innerHTML = response.data.map(complaint => `
            <div class="complaint-card" style="border-left-color: var(--status-${complaint.status.replace(' ', '-')})">
                <div class="complaint-header">
                    <div>
                        <h3>${complaint.title}</h3>
                        <div class="complaint-meta">
                            <span><i class="fa-solid fa-tag"></i> ${complaint.category}</span>
                            <span><i class="fa-solid fa-location-dot"></i> ${complaint.location}</span>
                            <span><i class="fa-solid fa-clock"></i> ${formatDate(complaint.createdAt)}</span>
                        </div>
                    </div>
                    <span class="status-badge status-${complaint.status.replace(' ', '-')}">${complaint.status}</span>
                </div>
                <p>${complaint.description}</p>
                ${complaint.image ? `<img src="${complaint.image}" alt="Complaint Image" class="complaint-image">` : ''}
            </div>
        `).join('');

    } catch (error) {
        container.innerHTML = `<p style="color:red">Error loading complaints: ${error.message}</p>`;
    }
}

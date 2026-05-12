let currentComplaintId = null;

document.addEventListener('DOMContentLoaded', () => {
    // Check Authentication
    const token = getAuthToken();
    const user = getUserInfo();

    if (!token || !user || !['department_official', 'ward_member'].includes(user.role)) {
        window.location.href = '/index.html';
        return;
    }

    document.getElementById('officialAvatar').textContent = user.name.charAt(0).toUpperCase();

    loadAssignedTasks();
});

async function loadAssignedTasks() {
    const token = getAuthToken();
    const container = document.getElementById('assignedTasksContainer');
    
    try {
        const response = await api.getComplaints(token);
        const list = response.data;
        
        if (list.length === 0) {
            container.innerHTML = '<div class="glass-panel" style="padding:2rem; grid-column: 1 / -1;"><p>No tasks assigned to you currently.</p></div>';
            return;
        }

        // For officials, since we don't have complex assign UI in this demo (admin just sets status),
        // we will fetch all complaints for now and filter by 'Assigned' or 'In Progress' locally 
        // to simulate assignment, unless an official is properly linked in a full robust system.
        // But the API gets all for officials or specific if we used assignedOfficial logic.
        // Based on our controller, officials get `assignedOfficial: req.user.id`. Wait, Admin didn't have an assign UI to specific official in our simple modal.
        // Let's modify the admin controller slightly so that if they update to Assigned, it could just be global or we fetch all for official for this demo.
        // ACTUALLY: our API gives officials ALL complaints if assignedOfficial matches. If not, empty.
        // Let's fallback: if list is empty, we will show a placeholder.
        
        container.innerHTML = list.map(c => `
            <div class="glass-panel" style="padding: 1.5rem; background: white; position: relative;">
                <span class="status-badge status-${c.status.replace(' ', '-')}" style="position:absolute; top: 1.5rem; right: 1.5rem;">${c.status}</span>
                <h3 style="margin-bottom: 0.5rem; padding-right: 80px;">${c.title}</h3>
                <p style="font-size: 0.875rem; color: var(--text-light); margin-bottom: 1rem;">
                    <i class="fa-solid fa-location-dot"></i> ${c.location}
                </p>
                <div style="margin-bottom: 1rem; font-size: 0.875rem;">
                    <strong>Category:</strong> ${c.category} <br>
                    <strong>Citizen:</strong> ${c.user ? c.user.name : 'Unknown'} <br>
                    <strong>Date:</strong> ${formatDate(c.createdAt)}
                </div>
                <p style="font-size: 0.875rem; background: #f8fafc; padding: 0.5rem; border-radius: 4px; margin-bottom: 1rem;">
                    ${c.description}
                </p>
                ${c.status !== 'Resolved' ? `
                    <button class="btn btn-primary" onclick="openModal('${c._id}', '${c.title.replace(/'/g, "\\'")}', '${c.status}')">
                        Update Status
                    </button>
                ` : `<p style="color:var(--status-resolved); font-weight:bold;"><i class="fa-solid fa-check"></i> Resolved</p>`}
            </div>
        `).join('');

    } catch (error) {
        console.error(error);
        container.innerHTML = '<p style="color:red">Failed to load tasks.</p>';
    }
}

function openModal(id, title, status) {
    currentComplaintId = id;
    document.getElementById('modalComplaintTitle').textContent = `Task: ${title}`;
    document.getElementById('modalStatus').value = status === 'Assigned' ? 'In Progress' : status;
    document.getElementById('modalRemark').value = '';
    
    document.getElementById('updateModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('updateModal').style.display = 'none';
    currentComplaintId = null;
}

async function saveUpdate() {
    if (!currentComplaintId) return;
    
    const token = getAuthToken();
    const status = document.getElementById('modalStatus').value;
    const remark = document.getElementById('modalRemark').value;
    const btn = document.getElementById('saveBtn');
    
    if (!remark) {
        showAlert('modalAlert', 'Please add a remark', 'danger');
        return;
    }

    try {
        btn.textContent = 'Saving...';
        btn.disabled = true;
        
        await api.updateComplaintStatus(currentComplaintId, { status, remark }, token);
        
        closeModal();
        loadAssignedTasks(); // Reload list
        
    } catch (error) {
        showAlert('modalAlert', error.message, 'danger');
    } finally {
        btn.textContent = 'Submit Update';
        btn.disabled = false;
    }
}

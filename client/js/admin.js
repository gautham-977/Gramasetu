let currentComplaintId = null;

document.addEventListener('DOMContentLoaded', () => {
    // Check Authentication
    const token = getAuthToken();
    const user = getUserInfo();

    if (!token || !user || !['panchayat_admin', 'district_admin', 'super_admin'].includes(user.role)) {
        window.location.href = '/index.html';
        return;
    }

    loadDashboardData();
});

async function loadDashboardData() {
    const token = getAuthToken();
    
    try {
        // Load Stats
        const statsRes = await api.getComplaintStats(token);
        const stats = statsRes.data;
        
        document.getElementById('statsContainer').innerHTML = `
            <div class="stat-card glass-panel">
                <div class="stat-icon total"><i class="fa-solid fa-list-ol"></i></div>
                <div class="stat-details">
                    <h3>${stats.total}</h3>
                    <p>Total Complaints</p>
                </div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-icon pending"><i class="fa-solid fa-clock"></i></div>
                <div class="stat-details">
                    <h3>${stats.pending}</h3>
                    <p>Pending / Unassigned</p>
                </div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-icon assigned"><i class="fa-solid fa-user-check"></i></div>
                <div class="stat-details">
                    <h3>${stats.assigned + stats.inProgress}</h3>
                    <p>Assigned & In Progress</p>
                </div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-icon resolved"><i class="fa-solid fa-check-circle"></i></div>
                <div class="stat-details">
                    <h3>${stats.resolved}</h3>
                    <p>Resolved</p>
                </div>
            </div>
        `;

        // Load List
        const listRes = await api.getComplaints(token);
        const list = listRes.data;
        
        const tbody = document.getElementById('adminComplaintsList');
        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center">No complaints found.</td></tr>';
            return;
        }

        tbody.innerHTML = list.map(c => `
            <tr>
                <td><small style="color:var(--text-light)">...${c._id.substring(c._id.length - 6)}</small></td>
                <td>${c.user ? c.user.name : 'Unknown'}</td>
                <td>${c.category}</td>
                <td>
                    <span style="color: ${c.priority === 'High' ? 'red' : c.priority === 'Medium' ? 'orange' : 'green'}">
                        ${c.priority}
                    </span>
                </td>
                <td><span class="status-badge status-${c.status.replace(' ', '-')}">${c.status}</span></td>
                <td>${formatDate(c.createdAt)}</td>
                <td>
                    <button onclick="openModal('${c._id}', '${c.title.replace(/'/g, "\\'")}', '${c.status}')" 
                            style="padding:0.25rem 0.5rem; background:var(--secondary-color); color:white; border:none; border-radius:4px; cursor:pointer;">
                        Manage
                    </button>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error(error);
        showAlert('modalAlert', 'Failed to load data', 'danger');
    }
}

function openModal(id, title, status) {
    currentComplaintId = id;
    document.getElementById('modalComplaintTitle').textContent = `Manage: ${title}`;
    document.getElementById('modalStatus').value = status;
    document.getElementById('modalRemark').value = '';
    
    document.getElementById('assignModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('assignModal').style.display = 'none';
    currentComplaintId = null;
}

async function saveAssignment() {
    if (!currentComplaintId) return;
    
    const token = getAuthToken();
    const status = document.getElementById('modalStatus').value;
    const remark = document.getElementById('modalRemark').value;
    const btn = document.getElementById('saveBtn');
    
    try {
        btn.textContent = 'Saving...';
        btn.disabled = true;
        
        await api.updateComplaintStatus(currentComplaintId, { status, remark }, token);
        
        closeModal();
        loadDashboardData(); // Reload list
        
    } catch (error) {
        showAlert('modalAlert', error.message, 'danger');
    } finally {
        btn.textContent = 'Save Changes';
        btn.disabled = false;
    }
}

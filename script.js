// DOM Elements
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const tableBody = document.querySelector('.cart-table tbody');

// Event Listeners
searchInput.addEventListener('input', filterTable);
statusFilter.addEventListener('change', filterTable);

// Attach click handlers to all action buttons
document.addEventListener('DOMContentLoaded', () => {
    attachActionHandlers();
    updateStats();
});

// Filter table based on search input and status filter
function filterTable() {
    const searchTerm = searchInput.value.toLowerCase();
    const statusTerm = statusFilter.value;
    const rows = tableBody.getElementsByTagName('tr');

    Array.from(rows).forEach(row => {
        const customerName = row.querySelector('.customer-name').textContent.toLowerCase();
        const customerEmail = row.querySelector('.customer-email').textContent.toLowerCase();
        const status = row.querySelector('.status').textContent.toLowerCase();
        const products = Array.from(row.querySelectorAll('.product'))
            .map(product => product.textContent.toLowerCase());

        const matchesSearch = customerName.includes(searchTerm) || 
                            customerEmail.includes(searchTerm) ||
                            products.some(product => product.includes(searchTerm));
        
        const matchesStatus = statusTerm === 'all' || status.includes(statusTerm.toLowerCase());

        row.style.display = matchesSearch && matchesStatus ? '' : 'none';
    });

    updateStats();
}

// Update dashboard statistics based on visible rows
function updateStats() {
    const rows = Array.from(tableBody.getElementsByTagName('tr'));
    const visibleRows = rows.filter(row => row.style.display !== 'none');
    
    const totalCarts = visibleRows.length;
    const recoveredCarts = visibleRows.filter(row => 
        row.querySelector('.status').classList.contains('recovered')).length;
    const pendingCarts = visibleRows.filter(row => 
        row.querySelector('.status').classList.contains('pending')).length;
    
    const recoveryRate = totalCarts ? Math.round((recoveredCarts / totalCarts) * 100) : 0;

    // Update stat cards
    document.querySelector('.stat-card:nth-child(1) .stat-number').textContent = totalCarts;
    document.querySelector('.stat-card:nth-child(2) .stat-number').textContent = `${recoveryRate}%`;
    document.querySelector('.stat-card:nth-child(3) .stat-number').textContent = pendingCarts;
}

// Attach handlers to action buttons
function attachActionHandlers() {
    // Send Email button handler
    document.querySelectorAll('.action-btn.send-email').forEach(button => {
        button.addEventListener('click', function(e) {
            const row = e.target.closest('tr');
            const statusSpan = row.querySelector('.status');
            
            // Update status to sent
            statusSpan.className = 'status sent';
            statusSpan.textContent = 'Email Sent';
            
            // Replace send email button with view details
            const tdAction = e.target.parentElement;
            tdAction.innerHTML = `<button class="action-btn view-details">View Details</button>`;
            
            // Attach new handler to view details button
            attachViewDetailsHandler(tdAction.querySelector('.view-details'));
            
            // Update stats
            updateStats();
            
            // Show success message
            showNotification('Recovery email sent successfully!');
        });
    });

    // View Details button handler
    document.querySelectorAll('.action-btn.view-details').forEach(button => {
        attachViewDetailsHandler(button);
    });
}

function attachViewDetailsHandler(button) {
    button.addEventListener('click', function(e) {
        const row = e.target.closest('tr');
        const customerName = row.querySelector('.customer-name').textContent;
        const products = Array.from(row.querySelectorAll('.product'))
            .map(product => product.textContent)
            .join(', ');
        
        alert(`Customer: ${customerName}\nProducts: ${products}`);
    });
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    // Add notification styles if not already in CSS
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #48bb78;
            color: white;
            padding: 1rem 2rem;
            border-radius: 6px;
            animation: slideIn 0.3s ease-out forwards;
            z-index: 1000;
        }
        
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease-out reverse forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
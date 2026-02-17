class EnhancedHospitalQueue {
    constructor() {
        this.queue = JSON.parse(localStorage.getItem('hospitalQueue')) || [];
        this.currentPatient = JSON.parse(localStorage.getItem('currentPatient')) || null;
        this.patientCounter = parseInt(localStorage.getItem('patientCounter')) || 1;
        this.servedToday = parseInt(localStorage.getItem('servedToday')) || 0;
        this.completedPatients = JSON.parse(localStorage.getItem('completedPatients')) || [];
        
        this.initializeEventListeners();
        this.updateClock();
        this.updateDisplay();
        this.loadSavedState();
        this.initializeKeyboardShortcuts();
        
        // Update clock every second
        setInterval(() => this.updateClock(), 1000);
        
        // Update wait times every minute
        setInterval(() => this.updateWaitTimes(), 60000);
        
        // Auto-save every 30 seconds
        setInterval(() => this.saveState(), 30000);
    }

    initializeEventListeners() {
        // Patient form submission
        document.getElementById('patientForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addPatient();
        });

        // Queue controls
        document.getElementById('callNext').addEventListener('click', () => {
            this.callNextPatient();
        });

        document.getElementById('clearQueue').addEventListener('click', () => {
            this.clearQueue();
        });

        document.getElementById('completeService').addEventListener('click', () => {
            this.completeService();
        });
    }

    updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
            hour12: true,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        document.getElementById('currentTime').textContent = timeString;
    }

    addPatient() {
        const name = document.getElementById('patientName').value.trim();
        const phone = document.getElementById('patientPhone').value.trim();
        const department = document.getElementById('department').value;
        const priority = document.getElementById('priority').value;

        if (!name || !phone || !department || !priority) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        const patient = {
            id: this.patientCounter++,
            name: name,
            phone: phone,
            department: department,
            priority: priority,
            registrationTime: new Date(),
            waitTime: 0
        };

        // Insert patient based on priority
        this.insertPatientByPriority(patient);
        
        // Clear form
        document.getElementById('patientForm').reset();
        
        // Update display and save
        this.updateDisplay();
        this.saveState();
        
        // Show success message
        this.showNotification(`${name} added to queue successfully!`, 'success');
    }

    insertPatientByPriority(patient) {
        const priorityOrder = { 'Emergency': 0, 'High': 1, 'Normal': 2 };
        const patientPriority = priorityOrder[patient.priority];
        
        let insertIndex = this.queue.length;
        
        for (let i = 0; i < this.queue.length; i++) {
            const queuePriority = priorityOrder[this.queue[i].priority];
            if (patientPriority < queuePriority) {
                insertIndex = i;
                break;
            }
        }
        
        this.queue.splice(insertIndex, 0, patient);
    }

    callNextPatient() {
        if (this.queue.length === 0) {
            this.showNotification('No patients in queue', 'warning');
            return;
        }

        if (this.currentPatient) {
            this.showNotification('Please complete current patient service first', 'warning');
            return;
        }

        this.currentPatient = this.queue.shift();
        this.updateDisplay();
        this.showCurrentPatient();
        this.saveState();
        
        this.showNotification(`Now serving: ${this.currentPatient.name}`, 'info');
    }

    completeService() {
        if (!this.currentPatient) return;
        
        const completedPatient = {
            ...this.currentPatient,
            completionTime: new Date(),
            totalWaitTime: Math.floor((new Date() - new Date(this.currentPatient.registrationTime)) / (1000 * 60))
        };
        
        this.completedPatients.push(completedPatient);
        this.servedToday++;
        
        const patientName = this.currentPatient.name;
        this.currentPatient = null;
        this.hideCurrentPatient();
        this.updateDisplay();
        this.saveState();
        
        this.showNotification(`Service completed for ${patientName}`, 'success');
    }

    clearQueue() {
        if (confirm('Are you sure you want to clear the entire queue?')) {
            this.queue = [];
            this.updateDisplay();
            this.saveState();
            this.showNotification('Queue cleared successfully', 'info');
        }
    }

    updateWaitTimes() {
        const now = new Date();
        this.queue.forEach(patient => {
            patient.waitTime = Math.floor((now - new Date(patient.registrationTime)) / (1000 * 60));
        });
        this.updateDisplay();
        this.saveState();
    }

    updateDisplay() {
        this.updateQueueList();
        this.updateStats();
    }

    updateQueueList() {
        const queueList = document.getElementById('queueList');
        
        if (this.queue.length === 0) {
            queueList.innerHTML = '<div class="empty-queue">No patients in queue</div>';
            return;
        }

        queueList.innerHTML = this.queue.map((patient, index) => `
            <div class="queue-item priority-${patient.priority.toLowerCase()}" data-patient-id="${patient.id}">
                <div class="patient-details">
                    <h4>${patient.name}</h4>
                    <div class="patient-meta">
                        ${patient.department} • ${patient.phone} • Priority: ${patient.priority}
                    </div>
                    <div class="patient-actions">
                        <button class="btn-small btn-move-up" onclick="window.hospitalQueue.movePatient(${patient.id}, 'up')" ${index === 0 ? 'disabled' : ''}>↑</button>
                        <button class="btn-small btn-move-down" onclick="window.hospitalQueue.movePatient(${patient.id}, 'down')" ${index === this.queue.length - 1 ? 'disabled' : ''}>↓</button>
                        <button class="btn-small btn-remove" onclick="window.hospitalQueue.removePatient(${patient.id})">✕</button>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div class="queue-number">${index + 1}</div>
                    <div class="wait-time">${patient.waitTime} min</div>
                </div>
            </div>
        `).join('');
    }

    updateStats() {
        const stats = this.getQueueStatistics();
        document.getElementById('totalPatients').textContent = stats.totalPatients;
        document.getElementById('avgWaitTime').textContent = stats.averageWaitTime;
    }

    showCurrentPatient() {
        const currentPatientDiv = document.getElementById('currentPatient');
        const patientInfo = currentPatientDiv.querySelector('.patient-info');
        
        patientInfo.innerHTML = `
            <span class="patient-number">#${this.currentPatient.id}</span>
            <span class="patient-name">${this.currentPatient.name}</span>
            <span class="patient-department">${this.currentPatient.department}</span>
        `;
        
        currentPatientDiv.style.display = 'block';
    }

    hideCurrentPatient() {
        document.getElementById('currentPatient').style.display = 'none';
    }

    saveState() {
        localStorage.setItem('hospitalQueue', JSON.stringify(this.queue));
        localStorage.setItem('currentPatient', JSON.stringify(this.currentPatient));
        localStorage.setItem('patientCounter', this.patientCounter.toString());
        localStorage.setItem('servedToday', this.servedToday.toString());
        localStorage.setItem('completedPatients', JSON.stringify(this.completedPatients));
    }

    loadSavedState() {
        if (this.currentPatient) {
            this.showCurrentPatient();
        }
    }

    getQueueStatistics() {
        const now = new Date();
        const stats = {
            totalPatients: this.queue.length,
            averageWaitTime: 0,
            longestWait: 0,
            emergencyPatients: 0,
            highPriorityPatients: 0,
            normalPatients: 0,
            departmentBreakdown: {},
            servedToday: this.servedToday
        };

        if (this.queue.length > 0) {
            let totalWait = 0;
            this.queue.forEach(patient => {
                const waitTime = Math.floor((now - new Date(patient.registrationTime)) / (1000 * 60));
                totalWait += waitTime;
                
                if (waitTime > stats.longestWait) {
                    stats.longestWait = waitTime;
                }

                // Priority counts
                switch (patient.priority) {
                    case 'Emergency':
                        stats.emergencyPatients++;
                        break;
                    case 'High':
                        stats.highPriorityPatients++;
                        break;
                    case 'Normal':
                        stats.normalPatients++;
                        break;
                }

                // Department breakdown
                if (!stats.departmentBreakdown[patient.department]) {
                    stats.departmentBreakdown[patient.department] = 0;
                }
                stats.departmentBreakdown[patient.department]++;
            });

            stats.averageWaitTime = Math.round(totalWait / this.queue.length);
        }

        return stats;
    }

    exportQueueData() {
        const stats = this.getQueueStatistics();
        const exportData = {
            timestamp: new Date().toISOString(),
            currentQueue: this.queue,
            currentPatient: this.currentPatient,
            statistics: stats,
            completedPatients: this.completedPatients.slice(-50) // Last 50 completed
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `queue-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        this.showNotification('Queue data exported successfully!', 'success');
    }

    searchPatients(query) {
        const searchTerm = query.toLowerCase();
        return this.queue.filter(patient => 
            patient.name.toLowerCase().includes(searchTerm) ||
            patient.phone.includes(searchTerm) ||
            patient.department.toLowerCase().includes(searchTerm)
        );
    }

    removePatient(patientId) {
        const patientIndex = this.queue.findIndex(p => p.id === patientId);
        if (patientIndex !== -1) {
            const removedPatient = this.queue.splice(patientIndex, 1)[0];
            this.updateDisplay();
            this.saveState();
            this.showNotification(`${removedPatient.name} removed from queue`, 'info');
            return true;
        }
        return false;
    }

    movePatient(patientId, direction) {
        const currentIndex = this.queue.findIndex(p => p.id === patientId);
        if (currentIndex === -1) return false;

        let newIndex;
        if (direction === 'up' && currentIndex > 0) {
            newIndex = currentIndex - 1;
        } else if (direction === 'down' && currentIndex < this.queue.length - 1) {
            newIndex = currentIndex + 1;
        } else {
            return false;
        }

        // Swap patients
        [this.queue[currentIndex], this.queue[newIndex]] = [this.queue[newIndex], this.queue[currentIndex]];
        
        this.updateDisplay();
        this.saveState();
        this.showNotification('Patient position updated', 'info');
        return true;
    }

    initializeKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Only if not typing in an input field
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            switch (e.key) {
                case 'n':
                case 'N':
                    // Focus on patient name input
                    document.getElementById('patientName')?.focus();
                    break;
                case 'c':
                case 'C':
                    // Call next patient
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.callNextPatient();
                    }
                    break;
                case 'Enter':
                    // Complete service if patient is being served
                    if (this.currentPatient && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        this.completeService();
                    }
                    break;
                case 'e':
                case 'E':
                    // Export data
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.exportQueueData();
                    }
                    break;
            }
        });
    }

    // Reset daily stats (call this at midnight or manually)
    resetDailyStats() {
        if (confirm('Are you sure you want to reset daily statistics?')) {
            this.servedToday = 0;
            this.completedPatients = [];
            this.saveState();
            this.updateStats();
            this.showNotification('Daily statistics reset successfully', 'info');
        }
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => {
            notification.remove();
        });

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '5px',
            color: 'white',
            fontWeight: 'bold',
            zIndex: '1000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });

        // Set background color based on type
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            info: '#3498db',
            warning: '#f39c12'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        // Add to page
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the enhanced queue system when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.hospitalQueue = new EnhancedHospitalQueue();
    
    // Add search functionality
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search patients...';
    searchInput.className = 'search-input';
    searchInput.style.cssText = `
        width: 100%;
        padding: 10px;
        margin-bottom: 15px;
        border: 2px solid #e0e0e0;
        border-radius: 5px;
        font-size: 1rem;
    `;
    
    const queueSection = document.querySelector('.queue-section h2');
    if (queueSection) {
        queueSection.parentNode.insertBefore(searchInput, queueSection.nextSibling);
        
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value;
            if (query.length > 0) {
                const results = window.hospitalQueue.searchPatients(query);
                // Filter display based on search results
                const queueItems = document.querySelectorAll('.queue-item');
                queueItems.forEach(item => {
                    const patientId = parseInt(item.getAttribute('data-patient-id'));
                    const isMatch = results.some(patient => patient.id === patientId);
                    item.style.display = isMatch ? 'flex' : 'none';
                });
            } else {
                // Show all items
                const queueItems = document.querySelectorAll('.queue-item');
                queueItems.forEach(item => {
                    item.style.display = 'flex';
                });
            }
        });
    }

    // Add export button
    const exportBtn = document.createElement('button');
    exportBtn.textContent = 'Export Data (Ctrl+E)';
    exportBtn.className = 'btn-secondary';
    exportBtn.onclick = () => window.hospitalQueue.exportQueueData();
    
    const queueControls = document.querySelector('.queue-controls');
    if (queueControls) {
        queueControls.appendChild(exportBtn);
    }
    
    // Show keyboard shortcuts help
    console.log('🏥 Hospital Queue System Keyboard Shortcuts:');
    console.log('N - Focus on patient name input');
    console.log('Ctrl+C - Call next patient');
    console.log('Ctrl+Enter - Complete current service');
    console.log('Ctrl+E - Export queue data');
});

// Add CSS for new elements
const additionalStyles = `
.btn-small {
    padding: 4px 8px;
    font-size: 0.8rem;
    margin: 0 2px;
    border: none;
    border-radius: 3px;
    cursor: pointer;
    transition: background-color 0.2s;
}

.btn-move-up, .btn-move-down {
    background: #3498db;
    color: white;
}

.btn-move-up:hover, .btn-move-down:hover {
    background: #2980b9;
}

.btn-remove {
    background: #e74c3c;
    color: white;
}

.btn-remove:hover {
    background: #c0392b;
}

.btn-small:disabled {
    background: #bdc3c7;
    cursor: not-allowed;
}

.patient-actions {
    margin-top: 8px;
    display: flex;
    gap: 5px;
}

.search-input:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.btn-secondary {
    background: #95a5a6;
    color: white;
    margin-left: 10px;
}

.btn-secondary:hover {
    background: #7f8c8d;
}
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
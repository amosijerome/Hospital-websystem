class DashboardQueue {
    constructor() {
        this.patients = JSON.parse(localStorage.getItem('dashboardPatients')) || [];
        this.servedToday = parseInt(localStorage.getItem('servedToday')) || 0;
        this.initializeEventListeners();
        this.updateStats();
        
        // Update stats every 30 seconds
        setInterval(() => this.updateStats(), 30000);
    }

    initializeEventListeners() {
        const form = document.getElementById('quickPatientForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addQuickPatient();
            });
        }

        // Navigation smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Mobile menu toggle
        const mobileMenu = document.getElementById('mobile-menu');
        const navMenu = document.querySelector('.nav-menu');
        
        if (mobileMenu && navMenu) {
            mobileMenu.addEventListener('click', () => {
                mobileMenu.classList.toggle('active');
                navMenu.classList.toggle('active');
            });
        }

        // Back to top button
        const backToTop = document.getElementById('backToTop');
        if (backToTop) {
            window.addEventListener('scroll', () => {
                if (window.pageYOffset > 300) {
                    backToTop.style.display = 'block';
                } else {
                    backToTop.style.display = 'none';
                }
            });

            backToTop.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }

        // Animate stats on scroll
        this.animateStatsOnScroll();
    }

    addQuickPatient() {
        const name = document.getElementById('quickName').value.trim();
        const department = document.getElementById('quickDepartment').value;
        const priority = document.getElementById('quickPriority').value;

        if (!name || !department || !priority) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        const patient = {
            id: Date.now(),
            name: name,
            department: department,
            priority: priority,
            registrationTime: new Date(),
            waitTime: 0
        };

        // Insert patient based on priority
        this.insertPatientByPriority(patient);
        
        // Save to localStorage
        localStorage.setItem('dashboardPatients', JSON.stringify(this.patients));
        
        // Clear form
        document.getElementById('quickPatientForm').reset();
        
        // Update stats
        this.updateStats();
        
        // Show success message
        this.showNotification(`${name} added to queue successfully!`, 'success');
    }

    insertPatientByPriority(patient) {
        const priorityOrder = { 'Emergency': 0, 'High': 1, 'Normal': 2 };
        const patientPriority = priorityOrder[patient.priority];
        
        let insertIndex = this.patients.length;
        
        for (let i = 0; i < this.patients.length; i++) {
            const queuePriority = priorityOrder[this.patients[i].priority];
            if (patientPriority < queuePriority) {
                insertIndex = i;
                break;
            }
        }
        
        this.patients.splice(insertIndex, 0, patient);
    }

    updateStats() {
        // Update wait times
        const now = new Date();
        this.patients.forEach(patient => {
            patient.waitTime = Math.floor((now - new Date(patient.registrationTime)) / (1000 * 60));
        });

        // Update display
        const totalPatientsEl = document.getElementById('quickTotalPatients');
        const avgWaitEl = document.getElementById('quickAvgWait');
        const servedTodayEl = document.getElementById('quickServedToday');

        if (totalPatientsEl) {
            totalPatientsEl.textContent = this.patients.length;
        }

        if (avgWaitEl) {
            const avgWaitTime = this.patients.length > 0 
                ? Math.round(this.patients.reduce((sum, p) => sum + p.waitTime, 0) / this.patients.length)
                : 0;
            avgWaitEl.textContent = avgWaitTime;
        }

        if (servedTodayEl) {
            servedTodayEl.textContent = this.servedToday;
        }

        // Save updated data
        localStorage.setItem('dashboardPatients', JSON.stringify(this.patients));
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
        
        // Add to page
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Remove after 4 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    animateStatsOnScroll() {
        const statsSection = document.querySelector('.stats');
        const statNumbers = document.querySelectorAll('.stat-number');
        
        if (!statsSection || statNumbers.length === 0) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    statNumbers.forEach(stat => {
                        const target = parseInt(stat.getAttribute('data-target'));
                        this.animateNumber(stat, target);
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(statsSection);
    }

    animateNumber(element, target) {
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current);
        }, 40);
    }

    // Method to simulate serving a patient (for demo purposes)
    serveNextPatient() {
        if (this.patients.length > 0) {
            this.patients.shift();
            this.servedToday++;
            localStorage.setItem('servedToday', this.servedToday.toString());
            localStorage.setItem('dashboardPatients', JSON.stringify(this.patients));
            this.updateStats();
            this.showNotification('Patient served successfully!', 'success');
        }
    }

    // Reset daily stats (call this at midnight or manually)
    resetDailyStats() {
        this.servedToday = 0;
        localStorage.setItem('servedToday', '0');
        this.updateStats();
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardQueue = new DashboardQueue();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Enter to add patient quickly
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            const form = document.getElementById('quickPatientForm');
            if (form) {
                form.dispatchEvent(new Event('submit'));
            }
        }
        
        // Ctrl/Cmd + S to serve next patient (for demo)
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            window.dashboardQueue.serveNextPatient();
        }
    });
});

// Add some demo functionality for testing
window.addEventListener('load', () => {
    // Add demo button for serving patients (hidden by default)
    const demoControls = document.createElement('div');
    demoControls.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 10px;
        border-radius: 8px;
        font-size: 12px;
        z-index: 1000;
        display: none;
    `;
    demoControls.innerHTML = `
        <div>Demo Controls (Ctrl+D to toggle)</div>
        <button onclick="window.dashboardQueue.serveNextPatient()" style="margin: 5px; padding: 5px 10px; border: none; border-radius: 4px; cursor: pointer;">Serve Next (Ctrl+S)</button>
        <button onclick="window.dashboardQueue.resetDailyStats()" style="margin: 5px; padding: 5px 10px; border: none; border-radius: 4px; cursor: pointer;">Reset Daily Stats</button>
    `;
    document.body.appendChild(demoControls);
    
    // Toggle demo controls with Ctrl+D
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            demoControls.style.display = demoControls.style.display === 'none' ? 'block' : 'none';
        }
    });
});
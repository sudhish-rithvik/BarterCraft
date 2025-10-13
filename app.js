// BarterCraft Application Logic

class BarterCraftApp {
    constructor() {
        this.currentUser = null;
        this.isLoggedIn = false;
        this.initializeApp();
    }

    initializeApp() {
        this.setupEventListeners();
        this.setupSmoothScrolling();
        this.loadUserSession();
    }

    setupEventListeners() {
        // Navigation events
        this.setupNavigation();
        
        // Modal events
        this.setupModals();
        
        // Form events
        this.setupForms();
        
        // Interactive elements
        this.setupInteractiveElements();
    }

    setupNavigation() {
        // Mobile menu toggle
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
            });
        }

        // Smooth scroll for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    setupModals() {
        // Registration modal
        const registerBtn = document.getElementById('register-btn');
        const getStartedBtn = document.getElementById('get-started-btn');
        const registrationModal = document.getElementById('registration-modal');
        const closeModal = document.getElementById('close-modal');

        // Profile modal
        const profileLink = document.querySelector('a[href="#profile"]');
        const profileModal = document.getElementById('profile-modal');
        const closeProfileModal = document.getElementById('close-profile-modal');
        const loginBtn = document.getElementById('login-btn');

        // Open registration modal
        [registerBtn, getStartedBtn].forEach(btn => {
            if (btn) {
                btn.addEventListener('click', () => {
                    this.openModal('registration-modal');
                });
            }
        });

        // Close registration modal
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                this.closeModal('registration-modal');
            });
        }

        // Open profile modal
        if (profileLink) {
            profileLink.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.isLoggedIn) {
                    this.openModal('profile-modal');
                    this.displayUserProfile();
                } else {
                    this.openModal('registration-modal');
                }
            });
        }

        // Login button
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                if (this.isLoggedIn) {
                    this.logout();
                } else {
                    this.simulateLogin();
                }
            });
        }

        // Close profile modal
        if (closeProfileModal) {
            closeProfileModal.addEventListener('click', () => {
                this.closeModal('profile-modal');
            });
        }

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });

        // Close modals with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    this.closeModal(modal.id);
                });
            }
        });
    }

    setupForms() {
        // Registration form
        const registrationForm = document.getElementById('registration-form');
        if (registrationForm) {
            registrationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration(new FormData(registrationForm));
            });
        }
    }

    setupInteractiveElements() {
        // Barter proposal buttons
        document.querySelectorAll('.barter-card .btn--primary').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.isLoggedIn) {
                    this.showNotification('Proposal sent successfully! The artisan will be notified.', 'success');
                } else {
                    this.showNotification('Please join the community to make trade proposals.', 'warning');
                    setTimeout(() => this.openModal('registration-modal'), 1000);
                }
            });
        });

        // Category browse buttons
        document.querySelectorAll('.category-card .btn--outline').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showNotification('Loading materials in this category...', 'info');
                // Simulate loading materials
                setTimeout(() => {
                    this.showNotification('Found 50+ materials available for trade!', 'success');
                }, 1500);
            });
        });

        // Community join buttons
        document.querySelectorAll('.community-card .btn--secondary').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.isLoggedIn) {
                    btn.textContent = 'Joined!';
                    btn.classList.add('btn--success');
                    btn.disabled = true;
                    this.showNotification('Welcome to the community! You can now participate in discussions.', 'success');
                } else {
                    this.showNotification('Please create an account to join communities.', 'warning');
                    setTimeout(() => this.openModal('registration-modal'), 1000);
                }
            });
        });

        // Workshop registration buttons
        document.querySelectorAll('.workshop-card .btn--primary').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.isLoggedIn) {
                    btn.textContent = 'Registered!';
                    btn.classList.remove('btn--primary');
                    btn.classList.add('btn--success');
                    btn.disabled = true;
                    this.showNotification('Successfully registered for the workshop!', 'success');
                } else {
                    this.showNotification('Please join BarterCraft to register for workshops.', 'warning');
                    setTimeout(() => this.openModal('registration-modal'), 1000);
                }
            });
        });

        // Learn more button
        const learnMoreBtn = document.getElementById('learn-more-btn');
        if (learnMoreBtn) {
            learnMoreBtn.addEventListener('click', () => {
                document.querySelector('#marketplace').scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            });
        }
    }

    setupSmoothScrolling() {
        // Add smooth scrolling to all internal links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const targetPosition = targetElement.offsetTop - headerHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    handleRegistration(formData) {
        const userData = {
            name: formData.get('name'),
            email: formData.get('email'),
            craftSpecialization: formData.get('craft-specialization'),
            location: formData.get('location'),
            experience: formData.get('experience')
        };

        // Simulate account creation
        setTimeout(() => {
            this.currentUser = userData;
            this.isLoggedIn = true;
            this.updateUIForLoggedInUser();
            this.closeModal('registration-modal');
            this.showNotification(`Welcome to BarterCraft, ${userData.name}! Your account has been created successfully.`, 'success');
            
            // Save user session
            this.saveUserSession();
        }, 1000);

        this.showNotification('Creating your account...', 'info');
    }

    simulateLogin() {
        // Simulate login with demo user
        const demoUser = {
            name: 'Priya Sharma',
            email: 'priya@example.com',
            craftSpecialization: 'Textile Weaving',
            location: 'Jaipur, Rajasthan',
            experience: 'Expert (10+ years)',
            tradesCompleted: 23,
            rating: 4.8
        };

        this.currentUser = demoUser;
        this.isLoggedIn = true;
        this.updateUIForLoggedInUser();
        this.saveUserSession();
        this.showNotification(`Welcome back, ${demoUser.name}!`, 'success');
    }

    logout() {
        this.currentUser = null;
        this.isLoggedIn = false;
        this.updateUIForLoggedOutUser();
        this.clearUserSession();
        this.showNotification('Successfully logged out. See you next time!', 'info');
    }

    updateUIForLoggedInUser() {
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        
        if (loginBtn) {
            loginBtn.textContent = 'Logout';
            loginBtn.classList.remove('btn--secondary');
            loginBtn.classList.add('btn--outline');
        }
        
        if (registerBtn) {
            registerBtn.textContent = 'Profile';
            registerBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.openModal('profile-modal');
                this.displayUserProfile();
            });
        }
    }

    updateUIForLoggedOutUser() {
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        
        if (loginBtn) {
            loginBtn.textContent = 'Login';
            loginBtn.classList.add('btn--secondary');
            loginBtn.classList.remove('btn--outline');
        }
        
        if (registerBtn) {
            registerBtn.textContent = 'Join Community';
        }

        // Reset community join buttons
        document.querySelectorAll('.community-card .btn--success').forEach(btn => {
            btn.textContent = 'Join Community';
            btn.classList.remove('btn--success');
            btn.classList.add('btn--secondary');
            btn.disabled = false;
        });

        // Reset workshop buttons
        document.querySelectorAll('.workshop-card .btn--success').forEach(btn => {
            btn.textContent = 'Register';
            btn.classList.remove('btn--success');
            btn.classList.add('btn--primary');
            btn.disabled = false;
        });
    }

    displayUserProfile() {
        if (!this.currentUser) return;

        const profileName = document.getElementById('profile-name');
        const profileCraft = document.getElementById('profile-craft');
        const profileLocation = document.getElementById('profile-location');
        const profileTrades = document.getElementById('profile-trades');
        const profileRating = document.getElementById('profile-rating');

        if (profileName) profileName.textContent = this.currentUser.name;
        if (profileCraft) profileCraft.textContent = this.currentUser.craftSpecialization;
        if (profileLocation) profileLocation.textContent = this.currentUser.location;
        if (profileTrades) profileTrades.textContent = this.currentUser.tradesCompleted || 0;
        if (profileRating) profileRating.textContent = this.currentUser.rating || '5.0';
    }

    saveUserSession() {
        // Since we can't use localStorage, we'll just keep it in memory
        // In a real app, this would save to localStorage or a backend
        window.barterCraftUser = this.currentUser;
        window.barterCraftLoggedIn = this.isLoggedIn;
    }

    loadUserSession() {
        // Load from memory (in a real app, this would load from localStorage)
        if (window.barterCraftUser && window.barterCraftLoggedIn) {
            this.currentUser = window.barterCraftUser;
            this.isLoggedIn = window.barterCraftLoggedIn;
            this.updateUIForLoggedInUser();
        }
    }

    clearUserSession() {
        // Clear from memory
        window.barterCraftUser = null;
        window.barterCraftLoggedIn = false;
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
            </div>
        `;

        // Add notification styles if not already present
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 80px;
                    right: 20px;
                    background: var(--color-surface);
                    border: 1px solid var(--color-card-border);
                    border-radius: var(--radius-base);
                    padding: var(--space-12) var(--space-16);
                    box-shadow: var(--shadow-lg);
                    z-index: 1001;
                    min-width: 300px;
                    max-width: 400px;
                    transform: translateX(120%);
                    transition: transform var(--duration-normal) var(--ease-standard);
                }
                .notification.show {
                    transform: translateX(0);
                }
                .notification--success {
                    border-left: 4px solid var(--color-success);
                }
                .notification--error {
                    border-left: 4px solid var(--color-error);
                }
                .notification--warning {
                    border-left: 4px solid var(--color-warning);
                }
                .notification--info {
                    border-left: 4px solid var(--color-info);
                }
                .notification-content {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: var(--space-12);
                }
                .notification-message {
                    color: var(--color-text);
                    font-size: var(--font-size-sm);
                    line-height: 1.4;
                }
                .notification-close {
                    background: none;
                    border: none;
                    cursor: pointer;
                    color: var(--color-text-secondary);
                    font-size: var(--font-size-lg);
                    padding: 0;
                    width: 20px;
                    height: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: var(--radius-sm);
                    transition: background-color var(--duration-fast) var(--ease-standard);
                }
                .notification-close:hover {
                    background-color: var(--color-secondary);
                    color: var(--color-text);
                }
            `;
            document.head.appendChild(styles);
        }

        // Add to page
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.transform = 'translateX(120%)';
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 5000);
    }

    // Utility methods for demo purposes
    animateStats() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const finalValue = parseInt(target.textContent.replace(/,/g, ''));
                    this.animateNumber(target, 0, finalValue, 2000);
                    observer.unobserve(target);
                }
            });
        });

        statNumbers.forEach(stat => {
            observer.observe(stat);
        });
    }

    animateNumber(element, start, end, duration) {
        const startTime = performance.now();
        const startValue = start;
        const endValue = end;
        
        const animate = (currentTime) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
            
            const currentValue = Math.round(startValue + (endValue - startValue) * easedProgress);
            element.textContent = currentValue.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new BarterCraftApp();
    
    // Animate stats when page loads
    setTimeout(() => {
        app.animateStats();
    }, 1000);

    // Add scroll effect for header
    let lastScrollY = window.scrollY;
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        
        if (header) {
            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                header.style.transform = 'translateY(-100%)';
            } else {
                header.style.transform = 'translateY(0)';
            }
        }
        
        lastScrollY = currentScrollY;
    });
    
    // Add parallax effect for hero section
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const parallax = scrolled * 0.5;
            hero.style.transform = `translateY(${parallax}px)`;
        });
    }

    // Add intersection observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe cards for animation
    const cards = document.querySelectorAll('.barter-card, .category-card, .community-card, .workshop-card');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BarterCraftApp;
}
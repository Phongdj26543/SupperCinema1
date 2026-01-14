// Coming Soon Movies Functionality
class ComingSoonManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupFiltering();
        this.setupTrailerButtons();
        this.setupRemindButtons();
        this.setupBookingButtons();
        this.initCountdownTimers();
    }

    setupFiltering() {
        const filterButtons = document.querySelectorAll('.date-filter-btn');
        const movieCards = document.querySelectorAll('.coming-soon-card');

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Remove active class from all buttons
                filterButtons.forEach(btn => btn.classList.remove('active'));
                
                // Add active class to clicked button
                button.classList.add('active');
                
                const filterDate = button.getAttribute('data-date');
                
                // Filter movie cards
                movieCards.forEach(card => {
                    const cardDate = card.getAttribute('data-date');
                    
                    if (filterDate === 'all' || cardDate === filterDate) {
                        card.style.display = 'block';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 100);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }

    setupTrailerButtons() {
        const trailerButtons = document.querySelectorAll('.watch-trailer-btn');
        
        trailerButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                const movieTitle = button.closest('.coming-soon-card').querySelector('.movie-title').textContent;
                
                // Hiển thị thông báo
                this.showNotification(`Trailer "${movieTitle}" sẽ sớm ra mắt!`, 'info');
                
                // Mở trailer modal nếu có
                if (window.trailerPlayer) {
                    const trailerId = button.getAttribute('data-trailer');
                    this.openTrailerModal(trailerId, movieTitle);
                }
            });
        });
    }

    openTrailerModal(trailerId, movieTitle) {
        // Tạo modal trailer tạm thời
        const tempModal = document.createElement('div');
        tempModal.className = 'modal temp-trailer-modal';
        tempModal.innerHTML = `
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h2>${movieTitle}</h2>
                <div class="trailer-coming-soon">
                    <div class="coming-soon-message">
                        <i class="fas fa-film" style="font-size: 60px; color: #e50914; margin-bottom: 20px;"></i>
                        <h3>TRAILER SẮP RA MẮT</h3>
                        <p>Trailer chính thức của phim sẽ được công bố vào ngày công chiếu.</p>
                        <p class="release-date-info">Khởi chiếu: <strong>16/01/2026</strong></p>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(tempModal);
        
        // Hiển thị modal
        setTimeout(() => {
            tempModal.style.display = 'flex';
            tempModal.classList.add('active');
        }, 10);
        
        // Đóng modal
        const closeBtn = tempModal.querySelector('.close-modal');
        closeBtn.addEventListener('click', () => {
            tempModal.classList.remove('active');
            setTimeout(() => {
                tempModal.remove();
            }, 300);
        });
        
        // Đóng khi click ra ngoài
        tempModal.addEventListener('click', (e) => {
            if (e.target === tempModal) {
                tempModal.classList.remove('active');
                setTimeout(() => {
                    tempModal.remove();
                }, 300);
            }
        });
    }

    setupRemindButtons() {
        const remindButtons = document.querySelectorAll('.btn-remind');
        
        remindButtons.forEach(button => {
            button.addEventListener('click', () => {
                const movieCard = button.closest('.coming-soon-card');
                const movieTitle = movieCard.querySelector('.movie-title').textContent;
                const releaseDate = movieCard.querySelector('.release-date').textContent;
                
                // Kiểm tra đăng nhập
                if (!this.isUserLoggedIn()) {
                    this.showNotification('Vui lòng đăng nhập để sử dụng tính năng nhắc lịch!', 'warning');
                    
                    // Mở modal đăng nhập
                    setTimeout(() => {
                        if (window.authManager) {
                            window.authManager.openLoginModal();
                        }
                    }, 1000);
                    
                    return;
                }
                
                // Thêm vào danh sách nhắc nhở
                this.addToReminderList(movieTitle, releaseDate);
                
                // Cập nhật UI
                button.innerHTML = '<i class="fas fa-check"></i> ĐÃ NHẮC';
                button.style.background = '#4CAF50';
                button.style.borderColor = '#4CAF50';
                button.disabled = true;
                
                this.showNotification(`Đã thêm "${movieTitle}" vào danh sách nhắc nhở!`, 'success');
            });
        });
    }

    setupBookingButtons() {
        const bookingButtons = document.querySelectorAll('.btn-booking:not(.disabled)');
        
        bookingButtons.forEach(button => {
            button.addEventListener('click', () => {
                const movieCard = button.closest('.coming-soon-card');
                const movieTitle = movieCard.querySelector('.movie-title').textContent;
                
                if (movieCard.classList.contains('sneak-show')) {
                    this.showNotification(`Đang mở trang đặt vé SNEAK SHOW cho "${movieTitle}"...`, 'info');
                    // Mở trang đặt vé sneak show
                    setTimeout(() => {
                        window.open('#sneak-show-booking', '_blank');
                    }, 500);
                } else {
                    this.showNotification(`Vé cho "${movieTitle}" chưa mở bán. Vui lòng quay lại sau!`, 'info');
                }
            });
        });
    }

    initCountdownTimers() {
        const movieCards = document.querySelectorAll('.coming-soon-card:not(.sneak-show)');
        
        movieCards.forEach(card => {
            const releaseDate = card.getAttribute('data-date');
            if (releaseDate && releaseDate !== 'all') {
                this.createCountdownTimer(card, releaseDate);
            }
        });
    }

    createCountdownTimer(card, releaseDate) {
        // Chỉ hiển thị countdown cho ngày trong tương lai
        const targetDate = new Date(releaseDate);
        const now = new Date();
        
        if (targetDate > now) {
            const countdownEl = document.createElement('div');
            countdownEl.className = 'coming-soon-countdown';
            countdownEl.innerHTML = `
                <div class="countdown-item">
                    <div class="countdown-value" id="days">00</div>
                    <div class="countdown-label">NGÀY</div>
                </div>
                <div class="countdown-item">
                    <div class="countdown-value" id="hours">00</div>
                    <div class="countdown-label">GIỜ</div>
                </div>
                <div class="countdown-item">
                    <div class="countdown-value" id="minutes">00</div>
                    <div class="countdown-label">PHÚT</div>
                </div>
            `;
            
            card.querySelector('.movie-poster-container').appendChild(countdownEl);
            
            // Cập nhật countdown mỗi phút
            this.updateCountdown(countdownEl, targetDate);
            setInterval(() => this.updateCountdown(countdownEl, targetDate), 60000);
        }
    }

    updateCountdown(countdownEl, targetDate) {
        const now = new Date();
        const timeRemaining = targetDate - now;
        
        if (timeRemaining <= 0) {
            countdownEl.innerHTML = '<span style="color:#4CAF50; font-weight:600;">ĐANG CHIẾU</span>';
            return;
        }
        
        const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
        
        countdownEl.querySelector('#days').textContent = days.toString().padStart(2, '0');
        countdownEl.querySelector('#hours').textContent = hours.toString().padStart(2, '0');
        countdownEl.querySelector('#minutes').textContent = minutes.toString().padStart(2, '0');
    }

    isUserLoggedIn() {
        return window.authManager && window.authManager.isLoggedIn();
    }

    addToReminderList(movieTitle, releaseDate) {
        // Lưu vào localStorage
        const reminders = JSON.parse(localStorage.getItem('movieReminders') || '[]');
        
        const reminder = {
            id: Date.now(),
            movieTitle,
            releaseDate,
            remindedAt: new Date().toISOString()
        };
        
        reminders.push(reminder);
        localStorage.setItem('movieReminders', JSON.stringify(reminders));
        
        // Gửi thông báo trình duyệt nếu được hỗ trợ
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`Nhắc lịch: ${movieTitle}`, {
                body: `Phim sẽ khởi chiếu vào ${releaseDate}`,
                icon: 'https://cdn-icons-png.flaticon.com/512/2991/2991148.png'
            });
        }
    }

    showNotification(message, type = 'info') {
        // Tạo notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Thêm vào body
        document.body.appendChild(notification);
        
        // Hiển thị
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Tự động ẩn
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
}

// Thêm CSS cho notifications
const notificationStyles = `
.notification {
    position: fixed;
    top: 100px;
    right: 20px;
    background: #1a1a1a;
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5);
    z-index: 9999;
    transform: translateX(100%);
    opacity: 0;
    transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    border-left: 4px solid #e50914;
    max-width: 350px;
}

.notification.show {
    transform: translateX(0);
    opacity: 1;
}

.notification-success {
    border-left-color: #4CAF50;
}

.notification-warning {
    border-left-color: #ff9800;
}

.notification-info {
    border-left-color: #2196F3;
}

.notification-content {
    display: flex;
    align-items: center;
    gap: 15px;
}

.notification-content i {
    font-size: 20px;
}

.notification-success .notification-content i {
    color: #4CAF50;
}

.notification-warning .notification-content i {
    color: #ff9800;
}

.notification-info .notification-content i {
    color: #2196F3;
}

.temp-trailer-modal .modal-content {
    max-width: 500px;
}

.trailer-coming-soon {
    padding: 40px;
    text-align: center;
}

.coming-soon-message h3 {
    color: #e50914;
    margin-bottom: 15px;
    font-size: 1.5rem;
}

.coming-soon-message p {
    color: rgba(255, 255, 255, 0.8);
    margin-bottom: 10px;
    line-height: 1.6;
}

.release-date-info {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    color: #ffd700 !important;
    font-size: 1.1rem;
}
`;

// Thêm styles vào document
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Khởi tạo
document.addEventListener('DOMContentLoaded', () => {
    window.comingSoonManager = new ComingSoonManager();
});
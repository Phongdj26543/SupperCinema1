// Auth Module - Quản lý đăng nhập/đăng ký

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadUserFromStorage();
        this.setupEventListeners();
    }

    loadUserFromStorage() {
        const userData = localStorage.getItem('cinemaMaxUser');
        if (userData) {
            this.currentUser = JSON.parse(userData);
            this.updateUIForLoggedInUser();
        }
    }

    setupEventListeners() {
        // Mở modal đăng nhập
        document.getElementById('open-login')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.openLoginModal();
        });

        // Mở modal đăng ký
        document.getElementById('open-register')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.openRegisterModal();
        });

        // Đóng modal
        document.getElementById('close-login')?.addEventListener('click', () => this.closeModals());
        document.getElementById('close-register')?.addEventListener('click', () => this.closeModals());

        // Chuyển đổi giữa đăng nhập và đăng ký
        document.getElementById('switch-to-register')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.closeModals();
            this.openRegisterModal();
        });

        document.getElementById('switch-to-login')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.closeModals();
            this.openLoginModal();
        });

        // Xử lý form đăng nhập
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Xử lý form đăng ký
        document.getElementById('register-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Toggle hiển thị mật khẩu
        this.setupPasswordToggle();

        // Đăng xuất
        document.getElementById('logout-btn')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });

        // Đóng modal khi click ra ngoài
        window.addEventListener('click', (e) => {
            const loginModal = document.getElementById('login-modal');
            const registerModal = document.getElementById('register-modal');
            
            if (e.target === loginModal || e.target === registerModal) {
                this.closeModals();
            }
        });
    }

    setupPasswordToggle() {
        const toggleLogin = document.getElementById('toggle-login-password');
        const toggleRegister = document.getElementById('toggle-register-password');
        const toggleConfirm = document.getElementById('toggle-confirm-password');

        toggleLogin?.addEventListener('click', () => {
            this.togglePasswordVisibility('login-password', toggleLogin);
        });

        toggleRegister?.addEventListener('click', () => {
            this.togglePasswordVisibility('register-password', toggleRegister);
        });

        toggleConfirm?.addEventListener('click', () => {
            this.togglePasswordVisibility('confirm-password', toggleConfirm);
        });
    }

    togglePasswordVisibility(inputId, icon) {
        const input = document.getElementById(inputId);
        const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
        input.setAttribute('type', type);
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    }

    openLoginModal() {
        this.closeModals();
        document.getElementById('login-modal').style.display = 'block';
    }

    openRegisterModal() {
        this.closeModals();
        document.getElementById('register-modal').style.display = 'block';
    }

    closeModals() {
        document.getElementById('login-modal').style.display = 'none';
        document.getElementById('register-modal').style.display = 'none';
        this.clearFormErrors();
    }

    clearFormErrors() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.style.display = 'none';
        });
    }

    showError(inputId, message) {
        let errorElement = document.querySelector(`#${inputId} + .error-message`);
        if (!errorElement) {
            const input = document.getElementById(inputId);
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            input.parentNode.appendChild(errorElement);
        }
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }

    validateRegisterForm() {
        let isValid = true;
        
        // Validate name
        const name = document.getElementById('register-name').value.trim();
        if (name.length < 2) {
            this.showError('register-name', 'Họ tên phải có ít nhất 2 ký tự');
            isValid = false;
        }

        // Validate email
        const email = document.getElementById('register-email').value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.showError('register-email', 'Email không hợp lệ');
            isValid = false;
        }

        // Validate phone
        const phone = document.getElementById('register-phone').value.trim();
        const phoneRegex = /^[0-9]{10,11}$/;
        if (!phoneRegex.test(phone)) {
            this.showError('register-phone', 'Số điện thoại không hợp lệ');
            isValid = false;
        }

        // Validate password
        const password = document.getElementById('register-password').value;
        if (password.length < 6) {
            this.showError('register-password', 'Mật khẩu phải có ít nhất 6 ký tự');
            isValid = false;
        }

        // Validate confirm password
        const confirmPassword = document.getElementById('confirm-password').value;
        if (password !== confirmPassword) {
            this.showError('confirm-password', 'Mật khẩu xác nhận không khớp');
            isValid = false;
        }

        // Validate terms
        const acceptTerms = document.getElementById('accept-terms').checked;
        if (!acceptTerms) {
            const termsError = document.createElement('div');
            termsError.className = 'error-message';
            termsError.textContent = 'Bạn phải đồng ý với điều khoản dịch vụ';
            termsError.style.display = 'block';
            document.getElementById('accept-terms').parentNode.appendChild(termsError);
            isValid = false;
        }

        return isValid;
    }

    async handleRegister() {
        if (!this.validateRegisterForm()) {
            return;
        }

        const userData = {
            name: document.getElementById('register-name').value.trim(),
            email: document.getElementById('register-email').value.trim(),
            phone: document.getElementById('register-phone').value.trim(),
            password: document.getElementById('register-password').value,
            createdAt: new Date().toISOString(),
            tickets: []
        };

        // Kiểm tra email đã tồn tại
        const existingUsers = JSON.parse(localStorage.getItem('cinemaMaxUsers') || '[]');
        if (existingUsers.some(user => user.email === userData.email)) {
            this.showError('register-email', 'Email này đã được đăng ký');
            return;
        }

        // Lưu user mới
        existingUsers.push(userData);
        localStorage.setItem('cinemaMaxUsers', JSON.stringify(existingUsers));

        // Đăng nhập ngay sau khi đăng ký
        this.currentUser = userData;
        localStorage.setItem('cinemaMaxUser', JSON.stringify(userData));

        // Hiển thị thông báo thành công
        this.showSuccessMessage('Đăng ký thành công!');

        // Cập nhật UI
        this.updateUIForLoggedInUser();
        this.closeModals();

        // Reset form
        document.getElementById('register-form').reset();
    }

    validateLoginForm() {
        let isValid = true;
        
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email) {
            this.showError('login-email', 'Vui lòng nhập email');
            isValid = false;
        }

        if (!password) {
            this.showError('login-password', 'Vui lòng nhập mật khẩu');
            isValid = false;
        }

        return isValid;
    }

    async handleLogin() {
        if (!this.validateLoginForm()) {
            return;
        }

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        const rememberMe = document.getElementById('remember-me')?.checked;

        // Lấy danh sách user từ localStorage
        const users = JSON.parse(localStorage.getItem('cinemaMaxUsers') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Đăng nhập thành công
            this.currentUser = user;
            
            // Lưu thông tin đăng nhập
            if (rememberMe) {
                localStorage.setItem('cinemaMaxUser', JSON.stringify(user));
            } else {
                sessionStorage.setItem('cinemaMaxUser', JSON.stringify(user));
            }

            // Hiển thị thông báo thành công
            this.showSuccessMessage('Đăng nhập thành công!');

            // Cập nhật UI
            this.updateUIForLoggedInUser();
            this.closeModals();

            // Reset form
            document.getElementById('login-form').reset();
        } else {
            // Đăng nhập thất bại
            this.showError('login-password', 'Email hoặc mật khẩu không đúng');
        }
    }

    updateUIForLoggedInUser() {
        const authButtons = document.querySelector('.auth-buttons');
        const userMenu = document.getElementById('user-menu');

        if (this.currentUser) {
            // Ẩn nút đăng nhập/đăng ký
            if (authButtons) authButtons.style.display = 'none';
            
            // Hiển thị user menu
            if (userMenu) {
                userMenu.style.display = 'block';
                document.getElementById('user-name').textContent = this.currentUser.name.split(' ')[0];
            }
        } else {
            // Hiển thị nút đăng nhập/đăng ký
            if (authButtons) authButtons.style.display = 'flex';
            
            // Ẩn user menu
            if (userMenu) userMenu.style.display = 'none';
        }
    }

    logout() {
        // Xóa thông tin user khỏi localStorage và sessionStorage
        localStorage.removeItem('cinemaMaxUser');
        sessionStorage.removeItem('cinemaMaxUser');
        
        this.currentUser = null;
        this.updateUIForLoggedInUser();
        
        // Hiển thị thông báo
        this.showSuccessMessage('Đã đăng xuất thành công!');
    }

    showSuccessMessage(message) {
        // Tạo hoặc lấy phần tử thông báo
        let successMessage = document.querySelector('.success-message');
        if (!successMessage) {
            successMessage = document.createElement('div');
            successMessage.className = 'success-message';
            document.body.appendChild(successMessage);
        }

        // Cập nhật nội dung
        successMessage.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;

        // Hiển thị
        successMessage.style.display = 'flex';

        // Tự động ẩn sau 3 giây
        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 3000);
    }

    // Kiểm tra xem user đã đăng nhập chưa
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // Lấy thông tin user hiện tại
    getCurrentUser() {
        return this.currentUser;
    }

    // Cập nhật thông tin user
    updateUserProfile(updatedData) {
        if (!this.currentUser) return false;

        // Cập nhật thông tin trong currentUser
        Object.assign(this.currentUser, updatedData);

        // Cập nhật trong localStorage
        localStorage.setItem('cinemaMaxUser', JSON.stringify(this.currentUser));

        // Cập nhật trong danh sách users
        const users = JSON.parse(localStorage.getItem('cinemaMaxUsers') || '[]');
        const userIndex = users.findIndex(u => u.email === this.currentUser.email);
        if (userIndex !== -1) {
            users[userIndex] = this.currentUser;
            localStorage.setItem('cinemaMaxUsers', JSON.stringify(users));
        }

        this.updateUIForLoggedInUser();
        return true;
    }

    // Thêm vé đã đặt
    addTicket(ticketData) {
        if (!this.currentUser) return false;

        if (!this.currentUser.tickets) {
            this.currentUser.tickets = [];
        }

        const ticket = {
            id: Date.now(),
            ...ticketData,
            bookingDate: new Date().toISOString()
        };

        this.currentUser.tickets.push(ticket);
        this.updateUserProfile(this.currentUser);

        return ticket.id;
    }

    // Lấy lịch sử đặt vé
    getTicketHistory() {
        return this.currentUser?.tickets || [];
    }
}

// Khởi tạo AuthManager khi trang được tải
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});
// Module.js - Sửa lại để modal hiển thị đúng
console.log("Module.js đã được load");

// Khởi tạo modal cơ bản
function initModals() {
    console.log("Đang khởi tạo modal...");
    
    const loginModal = document.getElementById('login-modal');
    const registerModal = document.getElementById('register-modal');
    const loginBtn = document.getElementById('open-login');
    const registerBtn = document.getElementById('open-register');
    
    if (!loginModal || !registerModal) {
        console.error("Không tìm thấy modal!");
        console.log("Login modal:", loginModal);
        console.log("Register modal:", registerModal);
        return;
    }
    
    // Hàm mở modal
    function openModal(modal) {
        // Đóng tất cả modal trước
        closeAllModals();
        
        // Hiển thị modal
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
        
        // Ngăn scroll body
        document.body.style.overflow = 'hidden';
        console.log("Modal đang hiển thị:", modal.id);
    }
    
    // Hàm đóng modal
    function closeModal(modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
        
        // Bật lại scroll body
        document.body.style.overflow = 'auto';
    }
    
    // Hàm đóng tất cả modal
    function closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            closeModal(modal);
        });
    }
    
    // Mở modal đăng nhập
    if (loginBtn) {
        loginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log("Mở modal đăng nhập");
            openModal(loginModal);
        });
    }
    
    // Mở modal đăng ký
    if (registerBtn) {
        registerBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log("Mở modal đăng ký");
            openModal(registerModal);
        });
    }
    
    // Đóng modal bằng nút close
    document.querySelectorAll('.close-modal').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });
    
    // Đóng modal khi click ra ngoài
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target);
        }
    });
    
    // Đóng modal bằng phím ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
    
    // Chuyển đổi giữa các modal
    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');
    
    if (switchToRegister) {
        switchToRegister.addEventListener('click', function(e) {
            e.preventDefault();
            closeModal(loginModal);
            setTimeout(() => {
                openModal(registerModal);
            }, 300);
        });
    }
    
    if (switchToLogin) {
        switchToLogin.addEventListener('click', function(e) {
            e.preventDefault();
            closeModal(registerModal);
            setTimeout(() => {
                openModal(loginModal);
            }, 300);
        });
    }
    
    console.log("Modal đã được khởi tạo thành công");
}

// Chạy khi DOM load xong
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initModals);
} else {
    initModals();
}
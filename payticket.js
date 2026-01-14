// Booking System for Mphongdzai Cinema
document.addEventListener('DOMContentLoaded', function() {
    initBookingSystem();
    generateDatePicker();
    generateSeatMap();
    initEventListeners();
    updateBookingSummary();
});

// Global booking data
const bookingData = {
    movie: {
        title: "LÀM GIÀU VỚI MÃ - CUỘC CHIẾN HOT XOĂN",
        duration: "120 phút",
        genre: "Hài, Tâm lý",
        rating: "8.5/10"
    },
    cinema: "CGV Vincom Center",
    cinemaAddress: "72 Lê Thánh Tôn, Quận 1, TP.HCM",
    date: new Date(),
    time: "14:00",
    format: "2d",
    seats: [],
    ticketCount: 0,
    basePrice: 80000,
    vipFee: 0,
    discount: 0,
    totalPrice: 0,
    promoCode: null,
    paymentMethod: "credit",
    ticketCode: generateTicketCode()
};

function initBookingSystem() {
    console.log("Mphongdzai Cinema Booking System Initialized");
    
    // Set initial date
    bookingData.date = new Date();
    
    // Set summary date
    updateSummaryDate();
}

function generateDatePicker() {
    const dateList = document.getElementById('date-list');
    const today = new Date();
    
    dateList.innerHTML = '';
    
    // Generate next 10 days
    for (let i = 0; i < 10; i++) {
        const date = new Date();
        date.setDate(today.getDate() + i);
        
        const dayNumber = date.getDate();
        const weekday = date.toLocaleDateString('vi-VN', { weekday: 'short' });
        
        const dateItem = document.createElement('div');
        dateItem.className = 'date-item';
        if (i === 0) dateItem.classList.add('active');
        
        dateItem.innerHTML = `
            <span class="date-day">${dayNumber}</span>
            <span class="date-weekday">${weekday.toUpperCase()}</span>
        `;
        
        dateItem.dataset.date = date.toISOString().split('T')[0];
        
        dateItem.addEventListener('click', function() {
            document.querySelectorAll('.date-item').forEach(item => {
                item.classList.remove('active');
            });
            this.classList.add('active');
            
            bookingData.date = new Date(this.dataset.date);
            updateSummaryDate();
            updateBookingSummary();
        });
        
        dateList.appendChild(dateItem);
    }
    
    // Date navigation
    document.querySelector('.prev-date').addEventListener('click', function() {
        dateList.scrollBy({ left: -150, behavior: 'smooth' });
    });
    
    document.querySelector('.next-date').addEventListener('click', function() {
        dateList.scrollBy({ left: 150, behavior: 'smooth' });
    });
}

function generateSeatMap() {
    const seatMap = document.getElementById('seat-map');
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    
    seatMap.innerHTML = '';
    
    rows.forEach((row, rowIndex) => {
        const seatRow = document.createElement('div');
        seatRow.className = 'seat-row';
        
        // Left row label
        const leftLabel = document.createElement('div');
        leftLabel.className = 'row-label';
        leftLabel.textContent = row;
        
        // Right row label
        const rightLabel = document.createElement('div');
        rightLabel.className = 'row-label';
        rightLabel.textContent = row;
        
        // Seats container
        const seatsContainer = document.createElement('div');
        seatsContainer.className = 'seats';
        
        // Generate 12 seats per row (with aisles)
        for (let seatNum = 1; seatNum <= 12; seatNum++) {
            // Skip seat 5 and 8 for aisle
            if (seatNum === 5 || seatNum === 8) {
                const aisle = document.createElement('div');
                aisle.style.width = '20px';
                seatsContainer.appendChild(aisle);
                continue;
            }
            
            const seat = document.createElement('div');
            seat.className = 'seat available';
            
            // Randomly mark some seats as occupied (20% chance)
            if (Math.random() < 0.2) {
                seat.classList.remove('available');
                seat.classList.add('occupied');
            }
            
            // Mark VIP seats (first 3 rows)
            if (rowIndex < 3) {
                seat.classList.add('vip');
            }
            
            const seatId = `${row}${seatNum}`;
            seat.dataset.seat = seatId;
            
            // Seat number indicator
            const seatNumber = document.createElement('div');
            seatNumber.className = 'seat-number';
            seatNumber.textContent = seatNum;
            seat.appendChild(seatNumber);
            
            seat.addEventListener('click', function() {
                if (!this.classList.contains('occupied')) {
                    this.classList.toggle('selected');
                    
                    const seatIndex = bookingData.seats.indexOf(seatId);
                    if (seatIndex === -1) {
                        bookingData.seats.push(seatId);
                    } else {
                        bookingData.seats.splice(seatIndex, 1);
                    }
                    
                    updateBookingSummary();
                }
            });
            
            seatsContainer.appendChild(seat);
        }
        
        // Assemble row
        seatRow.appendChild(leftLabel);
        seatRow.appendChild(seatsContainer);
        seatRow.appendChild(rightLabel);
        
        seatMap.appendChild(seatRow);
    });
}

function initEventListeners() {
    // Time slot selection
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.addEventListener('click', function() {
            document.querySelectorAll('.time-slot').forEach(s => {
                s.classList.remove('active');
            });
            this.classList.add('active');
            bookingData.time = this.querySelector('.time').textContent;
            updateSummaryTime();
            updateBookingSummary();
        });
    });
    
    // Format selection
    document.querySelectorAll('.format-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.format-option').forEach(opt => {
                opt.classList.remove('active');
            });
            this.classList.add('active');
            
            const format = this.querySelector('input').value;
            bookingData.format = format;
            
            // Update base price based on format
            switch(format) {
                case '2d':
                    bookingData.basePrice = 80000;
                    break;
                case '3d':
                    bookingData.basePrice = 100000;
                    break;
                case '4dx':
                    bookingData.basePrice = 150000;
                    break;
                case 'imax':
                    bookingData.basePrice = 180000;
                    break;
            }
            
            updateSummaryTime();
            updateBookingSummary();
        });
    });
    
    // Payment method selection
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.payment-option').forEach(opt => {
                opt.classList.remove('active');
            });
            this.classList.add('active');
            bookingData.paymentMethod = this.querySelector('input').value;
        });
    });
    
    // Promo code
    document.getElementById('apply-promo').addEventListener('click', applyPromoCode);
    document.getElementById('promo-code').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') applyPromoCode();
    });
    
    // Reset selection
    document.getElementById('reset-selection').addEventListener('click', function() {
        bookingData.seats = [];
        document.querySelectorAll('.seat.selected').forEach(seat => {
            seat.classList.remove('selected');
            seat.classList.add('available');
        });
        updateBookingSummary();
    });
    
    // Proceed to payment
    document.getElementById('proceed-payment').addEventListener('click', function() {
        if (bookingData.seats.length === 0) {
            showNotification('Vui lòng chọn ít nhất một ghế!', 'error');
            return;
        }
        
        updatePaymentModal();
        document.getElementById('payment-modal').style.display = 'block';
    });
    
    // Close modals
    document.getElementById('close-payment').addEventListener('click', function() {
        document.getElementById('payment-modal').style.display = 'none';
    });
    
    // Confirm payment
    document.getElementById('confirm-payment').addEventListener('click', function() {
        processPayment();
    });
    
    // Confirmation modal actions
    document.getElementById('print-ticket').addEventListener('click', function() {
        window.print();
    });
    
    document.getElementById('download-ticket').addEventListener('click', function() {
        downloadTicket();
    });
    
    document.getElementById('send-email').addEventListener('click', function() {
        sendEmailTicket();
    });
    
    document.getElementById('back-to-home').addEventListener('click', function() {
        window.location.href = 'pagehome.html';
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // Credit card formatting
    document.getElementById('card-number')?.addEventListener('input', formatCardNumber);
    document.getElementById('card-expiry')?.addEventListener('input', formatCardExpiry);
    document.getElementById('card-cvv')?.addEventListener('input', formatCardCVV);
}

function updateSummaryDate() {
    const dateElement = document.getElementById('summary-date');
    const options = { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' };
    const dateStr = bookingData.date.toLocaleDateString('vi-VN', options);
    dateElement.textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
}

function updateSummaryTime() {
    const timeElement = document.getElementById('summary-time');
    const formatMap = {
        '2d': '2D',
        '3d': '3D',
        '4dx': '4DX',
        'imax': 'IMAX'
    };
    timeElement.textContent = `${bookingData.time} - ${formatMap[bookingData.format]}`;
}

function updateBookingSummary() {
    // Update selected seats list
    const seatsList = document.getElementById('selected-seats-list');
    if (bookingData.seats.length > 0) {
        seatsList.textContent = bookingData.seats.sort().join(', ');
    } else {
        seatsList.textContent = 'Chưa chọn ghế';
    }
    
    // Calculate totals
    bookingData.ticketCount = bookingData.seats.length;
    
    // Calculate VIP fee (30% extra for VIP seats)
    let vipSeats = bookingData.seats.filter(seat => 
        seat.startsWith('A') || seat.startsWith('B') || seat.startsWith('C')
    ).length;
    
    bookingData.vipFee = vipSeats * bookingData.basePrice * 0.3;
    
    // Calculate subtotal
    const subtotal = (bookingData.ticketCount * bookingData.basePrice) + bookingData.vipFee;
    
    // Apply discount
    const discountAmount = bookingData.discount;
    bookingData.totalPrice = Math.max(0, subtotal - discountAmount);
    
    // Update UI
    document.getElementById('subtotal-price').textContent = formatCurrency(subtotal);
    document.getElementById('vip-fee').textContent = formatCurrency(bookingData.vipFee);
    document.getElementById('discount-amount').textContent = `-${formatCurrency(discountAmount)}`;
    document.getElementById('total-price').textContent = formatCurrency(bookingData.totalPrice);
    
    // Update payment button text
    const paymentBtn = document.getElementById('proceed-payment');
    if (bookingData.ticketCount > 0) {
        paymentBtn.innerHTML = `
            <i class="fas fa-shopping-cart"></i> 
            Thanh toán ${formatCurrency(bookingData.totalPrice)}
            <i class="fas fa-arrow-right"></i>
        `;
    } else {
        paymentBtn.innerHTML = `
            <i class="fas fa-shopping-cart"></i> 
            Tiếp tục thanh toán
            <i class="fas fa-arrow-right"></i>
        `;
    }
}

function applyPromoCode() {
    const promoInput = document.getElementById('promo-code');
    const promoCode = promoInput.value.trim().toUpperCase();
    
    if (!promoCode) {
        showNotification('Vui lòng nhập mã khuyến mãi!', 'warning');
        return;
    }
    
    // Simulate promo code validation
    const validPromoCodes = {
        'MPHONG10': 0.1,  // 10% discount
        'CINEMA50': 50000, // 50,000đ discount
        'WELCOME100': 100000, // 100,000đ discount
        'VIP2024': 0.15   // 15% discount
    };
    
    if (validPromoCodes[promoCode]) {
        const discount = validPromoCodes[promoCode];
        if (discount < 1) {
            // Percentage discount
            bookingData.discount = (bookingData.ticketCount * bookingData.basePrice + bookingData.vipFee) * discount;
        } else {
            // Fixed amount discount
            bookingData.discount = discount;
        }
        
        bookingData.promoCode = promoCode;
        showNotification(`Áp dụng mã khuyến mãi thành công! Giảm ${formatCurrency(bookingData.discount)}`, 'success');
        promoInput.value = '';
    } else {
        showNotification('Mã khuyến mãi không hợp lệ!', 'error');
        bookingData.discount = 0;
        bookingData.promoCode = null;
    }
    
    updateBookingSummary();
}

function updatePaymentModal() {
    // Update payment amount
    document.getElementById('payment-amount').textContent = formatCurrency(bookingData.totalPrice);
    
    // Update cinema info for cash payment
    document.getElementById('cash-cinema-name').textContent = bookingData.cinema;
    document.getElementById('cash-cinema-address').textContent = bookingData.cinemaAddress;
    
    // Generate QR codes
    generateQRCode('momo-qr', `momo://payment?amount=${bookingData.totalPrice}&description=Mphongdzai Cinema`);
    generateQRCode('zalopay-qr', `zalopay://app?amount=${bookingData.totalPrice}&description=Mphongdzai Cinema`);
    
    // Show selected payment method
    showPaymentForm(bookingData.paymentMethod);
}

function showPaymentForm(method) {
    // Hide all payment forms
    document.querySelectorAll('.payment-form').forEach(form => {
        form.classList.remove('active');
    });
    
    // Show selected payment form
    document.getElementById(`${method}-form`).classList.add('active');
}

function processPayment() {
    const confirmBtn = document.getElementById('confirm-payment');
    const originalText = confirmBtn.innerHTML;
    
    // Show loading state
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ĐANG XỬ LÝ...';
    confirmBtn.disabled = true;
    
    // Simulate payment processing
    setTimeout(() => {
        // Generate new ticket code
        bookingData.ticketCode = generateTicketCode();
        
        // Update confirmation modal
        updateConfirmationModal();
        
        // Hide payment modal
        document.getElementById('payment-modal').style.display = 'none';
        
        // Show confirmation modal
        document.getElementById('confirmation-modal').style.display = 'block';
        
        // Reset button
        confirmBtn.innerHTML = originalText;
        confirmBtn.disabled = false;
        
        // Show success notification
        showNotification('Đặt vé thành công! Thông tin vé đã được gửi đến email của bạn.', 'success');
    }, 2000);
}

function updateConfirmationModal() {
    // Update ticket details
    document.getElementById('confirm-movie').textContent = bookingData.movie.title;
    document.getElementById('confirm-cinema').textContent = bookingData.cinema;
    document.getElementById('confirm-datetime').textContent = `${bookingData.time}, ${bookingData.date.toLocaleDateString('vi-VN')}`;
    document.getElementById('confirm-seats').textContent = bookingData.seats.sort().join(', ');
    document.getElementById('confirm-format').textContent = bookingData.format.toUpperCase();
    document.getElementById('confirm-total').textContent = formatCurrency(bookingData.totalPrice);
    document.getElementById('ticket-code-number').textContent = bookingData.ticketCode;
    
    // Generate ticket QR code
    const ticketData = {
        code: bookingData.ticketCode,
        movie: bookingData.movie.title,
        cinema: bookingData.cinema,
        datetime: `${bookingData.time}, ${bookingData.date.toLocaleDateString('vi-VN')}`,
        seats: bookingData.seats.join(','),
        total: bookingData.totalPrice
    };
    
    generateQRCode('ticket-qr', JSON.stringify(ticketData));
}

function generateTicketCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'TKT-';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function generateQRCode(elementId, data) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    // Clear previous QR code
    element.innerHTML = '';
    
    // Create a simple QR code visualization (in real app, use a QR library)
    const qrSize = 160;
    const canvas = document.createElement('canvas');
    canvas.width = qrSize;
    canvas.height = qrSize;
    const ctx = canvas.getContext('2d');
    
    // Generate simple pattern (for demo)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, qrSize, qrSize);
    
    // Add pattern
    ctx.fillStyle = '#000000';
    const moduleSize = 8;
    const modules = Math.floor(qrSize / moduleSize);
    
    for (let y = 0; y < modules; y++) {
        for (let x = 0; x < modules; x++) {
            if ((x + y) % 3 === 0 || (x * y) % 5 === 0) {
                ctx.fillRect(x * moduleSize, y * moduleSize, moduleSize, moduleSize);
            }
        }
    }
    
    // Add border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, qrSize, qrSize);
    
    // Add logo in center (optional)
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(qrSize/2, qrSize/2, moduleSize * 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    element.appendChild(canvas);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatCardNumber(e) {
    let value = e.target.value.replace(/\D/g, '');
    value = value.substring(0, 16);
    
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += ' ';
        formatted += value[i];
    }
    
    e.target.value = formatted;
}

function formatCardExpiry(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value.substring(0, 5);
}

function formatCardCVV(e) {
    let value = e.target.value.replace(/\D/g, '');
    e.target.value = value.substring(0, 3);
}

function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Add icon based on type
    let icon = '';
    switch(type) {
        case 'success':
            icon = '<i class="fas fa-check-circle"></i>';
            break;
        case 'error':
            icon = '<i class="fas fa-exclamation-circle"></i>';
            break;
        case 'warning':
            icon = '<i class="fas fa-exclamation-triangle"></i>';
            break;
        default:
            icon = '<i class="fas fa-info-circle"></i>';
    }
    
    notification.innerHTML = `
        ${icon}
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 30px;
        background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : type === 'warning' ? '#F59E0B' : '#3B82F6'};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 12px;
        font-weight: 500;
        z-index: 3000;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s forwards;
    `;
    
    // Add keyframes for animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; transform: translateX(100%); }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
        if (style.parentNode) {
            style.remove();
        }
    }, 3000);
}

function downloadTicket() {
    showNotification('Đang tải xuống vé...', 'info');
    
    // Simulate download
    setTimeout(() => {
        showNotification('Tải xuống thành công!', 'success');
        
        // In real app, generate and download PDF
        const ticketData = `
            Mphongdzai Cinema
            ===================
            Mã vé: ${bookingData.ticketCode}
            Phim: ${bookingData.movie.title}
            Rạp: ${bookingData.cinema}
            Ngày: ${bookingData.date.toLocaleDateString('vi-VN')}
            Giờ: ${bookingData.time}
            Ghế: ${bookingData.seats.sort().join(', ')}
            Định dạng: ${bookingData.format.toUpperCase()}
            Tổng tiền: ${formatCurrency(bookingData.totalPrice)}
            ===================
            Cảm ơn bạn đã đặt vé!
        `;
        
        const blob = new Blob([ticketData], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ve-${bookingData.ticketCode}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 1000);
}

function sendEmailTicket() {
    showNotification('Đang gửi lại email...', 'info');
    
    // Simulate email sending
    setTimeout(() => {
        showNotification('Đã gửi lại email thành công!', 'success');
    }, 1500);
}

// Auto-select demo seats for testing
function autoSelectDemoSeats() {
    const demoSeats = ['A3', 'A4', 'B5', 'B6'];
    
    demoSeats.forEach(seatId => {
        const seat = document.querySelector(`[data-seat="${seatId}"]`);
        if (seat && !seat.classList.contains('occupied')) {
            seat.classList.add('selected');
            bookingData.seats.push(seatId);
        }
    });
    
    updateBookingSummary();
}

// Uncomment for demo
// setTimeout(autoSelectDemoSeats, 1000);
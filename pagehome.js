// Thêm vào cuối phần script hiện tại
// Mobile search functionality
const mobileSearchToggle = document.getElementById('mobileSearchToggle');
const mobileSearchBox = document.getElementById('mobileSearchBox');
const closeMobileSearch = document.getElementById('closeMobileSearch');

if (mobileSearchToggle) {
    // Tạo mobile search box nếu chưa có
    if (!mobileSearchBox) {
        const searchBoxHTML = `
            <div class="mobile-search-box" id="mobileSearchBox">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" placeholder="Tìm phim...">
                    <button class="close-mobile-search" id="closeMobileSearch">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        document.querySelector('header').insertAdjacentHTML('beforeend', searchBoxHTML);
    }
    
    // Toggle search box
    mobileSearchToggle.addEventListener('click', function() {
        const box = document.getElementById('mobileSearchBox');
        box.classList.toggle('active');
        if (box.classList.contains('active')) {
            box.querySelector('input').focus();
        }
    });
    
    // Close search box
    document.addEventListener('click', function(e) {
        const box = document.getElementById('mobileSearchBox');
        const toggle = document.getElementById('mobileSearchToggle');
        
        if (box && box.classList.contains('active')) {
            if (!box.contains(e.target) && !toggle.contains(e.target)) {
                box.classList.remove('active');
            }
        }
    });
}
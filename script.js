// script.js - Đơn giản
console.log("script.js đã được load");

// Thêm phim demo
function loadDemoMovies() {
    const movies = [
        {
            id: 1,
            title: "Dune: Hành Tinh Cát - Phần 2",
            poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            duration: "166 phút",
            rating: 8.8,
            genre: "Khoa học viễn tưởng",
            status: "now-showing"
        },
        {
            id: 2,
            title: "Kẻ Cắp Mặt Trăng 4",
            poster: "https://images.unsplash.com/photo-1595769812725-4c6564f70466?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            duration: "95 phút",
            rating: 7.5,
            genre: "Hoạt hình",
            status: "now-showing"
        }
    ];
    
    const nowShowing = document.getElementById('now-showing');
    const comingSoon = document.getElementById('coming-soon');
    
    if (nowShowing) {
        movies.filter(m => m.status === 'now-showing').forEach(movie => {
            nowShowing.innerHTML += `
                <div class="movie-card">
                    <img src="${movie.poster}" alt="${movie.title}" style="width:100%;height:300px;object-fit:cover">
                    <div style="padding:15px">
                        <h3>${movie.title}</h3>
                        <div style="display:flex;justify-content:space-between;color:#999;margin:10px 0">
                            <span>${movie.duration}</span>
                            <span>⭐ ${movie.rating}</span>
                        </div>
                        <p style="color:#999;font-size:14px">${movie.genre}</p>
                        <button style="width:100%;padding:10px;background:#e50914;color:white;border:none;border-radius:4px;cursor:pointer">
                            Đặt vé
                        </button>
                    </div>
                </div>
            `;
        });
    }
}

// Chạy khi DOM load xong
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM đã load xong - script.js");
    loadDemoMovies();
});
// Thêm event cho nút Xem Trailer trong hero
document.addEventListener('DOMContentLoaded', function() {
    // ... existing code ...
    
    // Trailer button functionality
    const playButton = document.querySelector('.play-button');
    if (playButton) {
        playButton.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Kiểm tra nếu player đã sẵn sàng
            if (window.trailerPlayer) {
                window.trailerPlayer.openTrailerModal();
            } else {
                // Fallback: mở YouTube trong tab mới
                window.open('https://www.youtube.com/watch?v=GAV25aB_1KE', '_blank');
            }
        });
    }
    
    // Auto-play khi modal mở (đảm bảo chất lượng cao)
    const trailerModal = document.getElementById('trailer-modal');
    if (trailerModal) {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    const isVisible = trailerModal.style.display === 'flex';
                    if (isVisible && window.trailerPlayer && window.trailerPlayer.player) {
                        // Đảm bảo chất lượng cao khi phát
                        setTimeout(() => {
                            window.trailerPlayer.setVideoQuality('hd1080');
                            window.trailerPlayer.player.playVideo();
                        }, 1000);
                    }
                }
            });
        });
        
        observer.observe(trailerModal, { attributes: true });
    }
});
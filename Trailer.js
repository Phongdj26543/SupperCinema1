// YouTube Trailer Player
class YouTubeTrailerPlayer {
    constructor() {
        this.player = null;
        this.videoId = 'GAV25aB_1KE'; // Video ID từ link YouTube
        this.isPlaying = false;
        this.quality = 'hd1080'; // Chất lượng mặc định
        this.init();
    }

    init() {
        this.loadYouTubeAPI();
        this.setupEventListeners();
        this.setupTrailerModal();
    }

    loadYouTubeAPI() {
        // Kiểm tra nếu API đã được load
        if (window.YT && window.YT.Player) {
            this.createPlayer();
            return;
        }

        // Load YouTube IFrame API
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

        // Tạo global callback
        window.onYouTubeIframeAPIReady = () => {
            this.createPlayer();
        };
    }

    createPlayer() {
        const playerContainer = document.getElementById('youtube-player');
        if (!playerContainer) return;

        // Hiển thị loading
        playerContainer.innerHTML = `
            <div class="video-loading">
                <div class="loading-spinner"></div>
                <p>Đang tải trailer...</p>
            </div>
        `;

        // Tạo player YouTube
        this.player = new YT.Player('youtube-player', {
            height: '100%',
            width: '100%',
            videoId: this.videoId,
            playerVars: {
                'autoplay': 0, // Tắt autoplay ban đầu
                'controls': 0, // Ẩn controls mặc định
                'rel': 0, // Không hiện video liên quan
                'showinfo': 0,
                'modestbranding': 1,
                'fs': 1, // Cho phép fullscreen
                'iv_load_policy': 3, // Ẩn chú thích
                'enablejsapi': 1,
                'origin': window.location.origin
            },
            events: {
                'onReady': (event) => this.onPlayerReady(event),
                'onStateChange': (event) => this.onPlayerStateChange(event),
                'onError': (error) => this.onPlayerError(error)
            }
        });
    }

    onPlayerReady(event) {
        console.log('YouTube Player is ready');
        const playerContainer = document.getElementById('youtube-player');
        
        // Xóa loading
        playerContainer.querySelector('.video-loading')?.remove();
        
        // Set chất lượng video
        this.setVideoQuality(this.quality);
        
        // Setup control buttons
        this.setupControlButtons();
    }

    onPlayerStateChange(event) {
        const state = event.data;
        
        switch(state) {
            case YT.PlayerState.PLAYING:
                this.isPlaying = true;
                this.updatePlayPauseButton();
                break;
            case YT.PlayerState.PAUSED:
            case YT.PlayerState.ENDED:
                this.isPlaying = false;
                this.updatePlayPauseButton();
                break;
        }
    }

    onPlayerError(error) {
        console.error('YouTube Player Error:', error);
        const playerContainer = document.getElementById('youtube-player');
        
        playerContainer.innerHTML = `
            <div class="video-loading">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #e50914; margin-bottom: 20px;"></i>
                <p>Không thể tải trailer. Vui lòng thử lại!</p>
                <button id="retry-load" class="btn-trailer" style="margin-top: 20px;">
                    <i class="fas fa-redo"></i> Thử lại
                </button>
            </div>
        `;
        
        document.getElementById('retry-load')?.addEventListener('click', () => {
            this.createPlayer();
        });
    }

    setupControlButtons() {
        const playBtn = document.getElementById('play-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const fullscreenBtn = document.getElementById('fullscreen-btn');
        const qualitySelect = document.getElementById('quality-select');

        if (playBtn) {
            playBtn.addEventListener('click', () => {
                if (this.player && this.player.playVideo) {
                    this.player.playVideo();
                }
            });
        }

        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                if (this.player && this.player.pauseVideo) {
                    this.player.pauseVideo();
                }
            });
        }

        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => {
                this.toggleFullscreen();
            });
        }

        if (qualitySelect) {
            qualitySelect.value = this.quality;
            qualitySelect.addEventListener('change', (e) => {
                this.setVideoQuality(e.target.value);
            });
        }
    }

    updatePlayPauseButton() {
        const playBtn = document.getElementById('play-btn');
        const pauseBtn = document.getElementById('pause-btn');
        
        if (playBtn && pauseBtn) {
            if (this.isPlaying) {
                playBtn.style.display = 'none';
                pauseBtn.style.display = 'flex';
            } else {
                playBtn.style.display = 'flex';
                pauseBtn.style.display = 'none';
            }
        }
    }

    setVideoQuality(quality) {
        if (!this.player) return;
        
        this.quality = quality;
        
        // Map quality to YouTube quality levels
        const qualityMap = {
            'hd1080': 'hd1080',
            'hd720': 'hd720',
            'large': 'large',
            'medium': 'medium',
            'small': 'small'
        };
        
        try {
            // Try to set playback quality
            this.player.setPlaybackQuality(qualityMap[quality]);
            
            // Also try to set suggested quality
            this.player.setPlaybackQualityRange(qualityMap[quality], qualityMap[quality]);
            
            console.log(`Video quality set to: ${quality}`);
        } catch (error) {
            console.warn('Could not set video quality:', error);
        }
    }

    toggleFullscreen() {
        const playerContainer = document.getElementById('youtube-player');
        
        if (!document.fullscreenElement) {
            if (playerContainer.requestFullscreen) {
                playerContainer.requestFullscreen();
            } else if (playerContainer.webkitRequestFullscreen) {
                playerContainer.webkitRequestFullscreen();
            } else if (playerContainer.msRequestFullscreen) {
                playerContainer.msRequestFullscreen();
            }
            
            // Đối với YouTube player, trigger fullscreen trong iframe
            if (this.player) {
                this.player.seekTo(this.player.getCurrentTime());
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    }

    setupEventListeners() {
        // Trailer button click
        const trailerButtons = document.querySelectorAll('.play-button, .btn-trailer[href="#"]');
        trailerButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.openTrailerModal();
            });
        });

        // Close trailer modal
        const closeTrailerBtn = document.getElementById('close-trailer');
        if (closeTrailerBtn) {
            closeTrailerBtn.addEventListener('click', () => {
                this.closeTrailerModal();
            });
        }

        // Close modal when clicking outside
        document.addEventListener('click', (e) => {
            const trailerModal = document.getElementById('trailer-modal');
            if (e.target === trailerModal) {
                this.closeTrailerModal();
            }
        });

        // Close modal with ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeTrailerModal();
            }
        });
    }

    setupTrailerModal() {
        const trailerModal = document.getElementById('trailer-modal');
        
        // Đóng modal khi video kết thúc
        if (window.YT && this.player) {
            this.player.addEventListener('onStateChange', (event) => {
                if (event.data === YT.PlayerState.ENDED) {
                    setTimeout(() => {
                        trailerModal.querySelector('.close-modal')?.click();
                    }, 2000);
                }
            });
        }
    }

    openTrailerModal() {
        const trailerModal = document.getElementById('trailer-modal');
        if (!trailerModal) return;

        // Hiển thị modal
        trailerModal.style.display = 'flex';
        setTimeout(() => {
            trailerModal.classList.add('active');
        }, 10);

        // Block body scroll
        document.body.style.overflow = 'hidden';

        // Play video khi modal mở
        setTimeout(() => {
            if (this.player && this.player.playVideo) {
                this.player.playVideo();
                this.setVideoQuality(this.quality); // Đảm bảo chất lượng cao
            }
        }, 500);

        // Focus vào modal cho phím tắt
        trailerModal.focus();
    }

    closeTrailerModal() {
        const trailerModal = document.getElementById('trailer-modal');
        if (!trailerModal) return;

        // Pause video
        if (this.player && this.player.pauseVideo) {
            this.player.pauseVideo();
        }

        // Đóng modal
        trailerModal.classList.remove('active');
        setTimeout(() => {
            trailerModal.style.display = 'none';
        }, 300);

        // Restore body scroll
        document.body.style.overflow = 'auto';
    }
}

// Khởi tạo khi DOM ready
document.addEventListener('DOMContentLoaded', () => {
    window.trailerPlayer = new YouTubeTrailerPlayer();
});
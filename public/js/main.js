// ===================================
// MAKEPLUS PORTFOLIO - MAIN JAVASCRIPT
// ===================================

// API Configuration
const API_BASE_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:3000/api'
    : 'https://wemakeplus.com/api';

// Client logos data - all SVG files from "Ils Nous Fais Confiance"
// Will be replaced by API data if available
const clientLogos = [];

// Store partner data from API
let partnersData = [];

// ===================================
// LANGUAGE SWITCHER
// ===================================
let currentLanguage = 'fr';

// Detect browser language on initialization
function detectBrowserLanguage() {
    const browserLang = navigator.language || navigator.userLanguage;
    const langCode = browserLang.toLowerCase().split('-')[0];

    // Set language based on browser: fr for French, en for English/Arabic/others
    if (langCode === 'fr') {
        return 'fr';
    } else {
        return 'en';
    }
}

function initializeLanguageSwitcher() {
    // Set initial language based on browser
    currentLanguage = detectBrowserLanguage();
    document.documentElement.setAttribute('data-lang', currentLanguage);

    // Bind language switch buttons
    const langButtons = document.querySelectorAll('.lang-btn');
    langButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === currentLanguage);
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang || 'fr';
            currentLanguage = lang;
            document.documentElement.setAttribute('data-lang', currentLanguage);
            langButtons.forEach(b => b.classList.toggle('active', b === btn));
            // Update all translatable text
            switchLanguage(currentLanguage);
        });
    });

    // Apply initial language to text
    switchLanguage(currentLanguage);
}

// Switch all translatable UI text between FR/EN
function switchLanguage(lang) {
    const langCode = lang === 'fr' ? 'fr' : 'en';
    document.documentElement.setAttribute('data-lang', langCode);

    // Text nodes
    const translatable = document.querySelectorAll('[data-fr],[data-en]');
    translatable.forEach(el => {
        const text = langCode === 'fr' ? el.dataset.fr : el.dataset.en;
        if (text) {
            el.textContent = text;
        }
    });

    // Placeholders
    const placeholderEls = document.querySelectorAll('[data-fr-placeholder],[data-en-placeholder]');
    placeholderEls.forEach(el => {
        const placeholder = langCode === 'fr' ? el.dataset.frPlaceholder : el.dataset.enPlaceholder;
        if (placeholder) {
            el.placeholder = placeholder;
        }
    });

    // Update video titles if videos loaded
    if (videos.length > 0) {
        updateVideoDisplay();
    }
}

// Preload key images (partner logos) to avoid flicker
function preloadImages() {
    // Only preload if we have partners data from API
    if (partnersData && partnersData.length > 0) {
        const logoPaths = partnersData.map(p => p.logoUrl || p.logo || p.image || p.src || p);
        logoPaths.forEach(src => {
            const img = new Image();
            img.src = src;
        });
    }
}

// Populate and animate the partner logo scroller
function initializeInfiniteScroll() {
    const scrollTopEl = document.querySelector('.clients-scroll-top');
    const scrollBottomEl = document.querySelector('.clients-scroll-bottom');
    if (!scrollTopEl || !scrollBottomEl) return;

    // Clear existing content
    scrollTopEl.innerHTML = '';
    scrollBottomEl.innerHTML = '';

    // Only use API data, no fallback to local files
    const sources = (partnersData && partnersData.length > 0)
        ? partnersData.map(p => p.logoUrl || p.logo || p.image || p.src || p)
        : [];

    if (sources.length === 0) {
        // Show a loading message or placeholder
        const loadingMsg = '<p style="color: var(--text-secondary); text-align: center; width: 100%;">Loading partners...</p>';
        scrollTopEl.innerHTML = loadingMsg;
        scrollBottomEl.innerHTML = loadingMsg;
        return;
    }

    // Split logos into two equal groups
    const halfLength = Math.ceil(sources.length / 2);
    const topLogos = sources.slice(0, halfLength);
    const bottomLogos = sources.slice(halfLength);

    // Function to create and append logos
    const createLogos = (container, logos) => {
        // Duplicate list for seamless scroll
        const items = [...logos, ...logos];

        items.forEach((src, idx) => {
            const img = document.createElement('img');
            img.className = 'client-logo';
            img.src = src.startsWith('http') ? src : src;
            img.alt = `Partner logo ${idx + 1}`;
            img.loading = 'lazy';
            container.appendChild(img);
        });
    };

    // Populate both scroll containers
    createLogos(scrollTopEl, topLogos);
    createLogos(scrollBottomEl, bottomLogos);
}

// Service cards click to expand functionality
function initializeServiceCards() {
    const cards = document.querySelectorAll('.service-card');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            const wasExpanded = card.classList.contains('expanded');

            // Close all other cards
            cards.forEach(c => c.classList.remove('expanded'));

            // Toggle current card
            if (!wasExpanded) {
                card.classList.add('expanded');
            }
        });

        // Keep hover effects
        card.addEventListener('mouseenter', () => card.classList.add('hover'));
        card.addEventListener('mouseleave', () => card.classList.remove('hover'));
    });

    // Close expanded card when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.service-card')) {
            cards.forEach(c => c.classList.remove('expanded'));
        }
    });
}

// Add simple fade-in when elements enter viewport
function initializeScrollAnimations() {
    const elements = document.querySelectorAll('.glass-card, .service-card, .section-title, .brand-description');
    if (elements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, { threshold: 0.2 });

    elements.forEach(el => observer.observe(el));
}

// Ensure the zelij pattern has enough items for the marquee
function initializeZelijScroll() {
    const scrollEl = document.querySelector('.zelij-scroll');
    if (!scrollEl) return;
    const children = Array.from(scrollEl.children);
    // Duplicate once to prevent gaps
    children.forEach(child => scrollEl.appendChild(child.cloneNode(true)));
}

// ===================================
// SMOOTH SCROLL FOR NAVIGATION
// ===================================
function initializeSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const targetId = this.getAttribute('href');
                const scrollOptions = {
                    behavior: 'smooth',
                    block: (targetId === '#partners' || targetId === '#projects') ? 'center' : 'start'
                };
                target.scrollIntoView(scrollOptions);
            }
        });
    });
}

// ===================================
// SCROLL SPY FOR NAVIGATION
// ===================================
function initializeScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                navLinks.forEach(link => link.classList.remove('active'));
                const activeLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
                if (activeLink) {
                    activeLink.classList.add('active');
                }
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
}

// ===================================
// IMAGE BANNER SECTION - CAROUSEL
// ===================================

// Image data from the banner folder - ALL images
const bannerImages = [
    '/assets/images/image banner/1760805844879.webp',
    '/assets/images/image banner/1764361797653.webp',
    '/assets/images/image banner/176436179h7653.webp',
    '/assets/images/image banner/4444.webp',
    '/assets/images/image banner/57575.webp',
    '/assets/images/image banner/57575577.webp',
    '/assets/images/image banner/619338173_881551611290836_6633103160078981264_n.webp',
    '/assets/images/image banner/619397823_881625594616771_939685517273663884_n.webp',
    '/assets/images/image banner/619531198_881625314616799_6462883478775567337_n.webp',
    '/assets/images/image banner/619717077_881562364623094_2733124533620119979_n.webp',
    '/assets/images/image banner/620156870_881551724624158_4351454094271379625_n.webp',
    '/assets/images/image banner/621693555_881625244616806_5481355044252639855_n.webp',
    '/assets/images/image banner/621813611_881562327956431_4098177285076142700_n.webp',
    '/assets/images/image banner/621855874_881561771289820_3740571018665066108_n.webp',
    '/assets/images/image banner/622248162_881551157957548_2753252420619694021_n.webp',
    '/assets/images/image banner/622340969_881562001289797_1942298190734559564_n.webp',
    '/assets/images/image banner/622368646_881625807950083_3346433395899183085_n.webp',
    '/assets/images/image banner/622393174_881516864627644_8365599069390683313_n.webp',
    '/assets/images/image banner/622711767_881516537961010_4442452410873038809_n.webp',
    '/assets/images/image banner/622809556_881551237957540_9011037769616206391_n.webp',
    '/assets/images/image banner/622834138_881625984616732_427518706005822300_n.webp',
    '/assets/images/image banner/623012931_881625687950095_7124488131316488822_n.webp',
    '/assets/images/image banner/623231883_881625447950119_7745891029830819723_n.webp',
    '/assets/images/image banner/623268030_881561967956467_3924911017783324421_n.webp',
    '/assets/images/image banner/623268031_881625514616779_932606318249991695_n.webp',
    '/assets/images/image banner/623298257_881551817957482_6724578814859852066_n.webp',
    '/assets/images/image banner/623362432_881551827957481_3387708142549373276_n.webp',
    '/assets/images/image banner/623363426_881625474616783_4132291312134780152_n.webp',
    '/assets/images/image banner/623365306_881625757950088_8066068804487579208_n.webp',
    '/assets/images/image banner/623366115_881551647957499_988769067082564872_n.webp',
    '/assets/images/image banner/dfgdfg.webp',
    '/assets/images/image banner/dghdhf.webp',
    '/assets/images/image banner/DSC0677.webp',
    '/assets/images/image banner/DSC067708.webp',
    '/assets/images/image banner/fgfdgd.webp',
    '/assets/images/image banner/grg.webp',
    '/assets/images/image banner/hdghgf.webp',
    '/assets/images/image banner/hdhgf.webp',
    '/assets/images/image banner/hgh.webp',
    '/assets/images/image banner/hhgf.webp',
    '/assets/images/image banner/hhh.webp',
    '/assets/images/image banner/hhhhh.webp',
    '/assets/images/image banner/il.webp',
    '/assets/images/image banner/jkqgtu.webp',
    '/assets/images/image banner/kjfjj.webp',
    '/assets/images/image banner/kkkkk.webp',
    '/assets/images/image banner/lll.webp',
    '/assets/images/image banner/lllllllll.webp',
    '/assets/images/image banner/llllllllllllllll.webp',
    '/assets/images/image banner/mmmk.webp',
    '/assets/images/image banner/sgfgd.webp',
    '/assets/images/image banner/tg.webp',
    '/assets/images/image banner/thtrytr.webp',
    '/assets/images/image banner/tytyr.webp',
    '/assets/images/image banner/u.webp',
    '/assets/images/image banner/yhfjhf.webp',
    '/assets/images/image banner/yt.webp'
];

let currentImageIndex = 0;
let imageCarouselAutoPlayInterval = null;

// Build image carousel
function buildImageCarousel() {
    const track = document.getElementById('image-track');
    const pagination = document.getElementById('image-pagination');

    if (!track) {
        console.error('❌ Image track container not found');
        return;
    }

    if (bannerImages.length === 0) {
        console.log('⚠️ No images to display');
        return;
    }

    console.log('🖼️ Creating image carousel for', bannerImages.length, 'images');

    // Clear existing content
    track.innerHTML = '';
    if (pagination) pagination.innerHTML = '';

    // Create image cards
    bannerImages.forEach((imageSrc, index) => {
        const card = document.createElement('div');
        card.className = 'image-card';
        card.dataset.index = index;

        card.innerHTML = `
            <div class="image-card-inner">
                <div class="image-wrapper">
                    <img src="${imageSrc}" alt="Project image ${index + 1}" loading="lazy">
                </div>
            </div>
        `;

        // Click on card to go to that image
        card.addEventListener('click', () => {
            if (index !== currentImageIndex) {
                goToImage(index);
            }
        });

        track.appendChild(card);
    });

    // Set up navigation buttons
    const prevBtn = document.getElementById('image-prev');
    const nextBtn = document.getElementById('image-next');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            goToImage(currentImageIndex - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            goToImage(currentImageIndex + 1);
        });
    }

    // Add touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50; // Minimum swipe distance in pixels
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - go to next image
                goToImage(currentImageIndex + 1);
            } else {
                // Swipe right - go to previous image
                goToImage(currentImageIndex - 1);
            }
        }
    }

    // Initialize first image as active
    currentImageIndex = 0;
    updateImageCarouselState();

    // Start auto-play
    startImageAutoPlay();

    console.log('✅ Image carousel built with ' + bannerImages.length + ' images');
}

// Navigate to specific image
function goToImage(index, isAutoPlay = false) {
    // Wrap around for infinite loop effect
    if (index < 0) {
        index = bannerImages.length - 1;
    } else if (index >= bannerImages.length) {
        index = 0;
    }

    currentImageIndex = index;
    updateImageCarouselState();

    // If manual navigation, restart auto-play timer
    if (!isAutoPlay) {
        startImageAutoPlay();
    }
}

// Update image carousel visual state
function updateImageCarouselState() {
    const cards = document.querySelectorAll('.image-card');
    const total = bannerImages.length;

    cards.forEach((card, index) => {
        // Remove all position classes
        card.classList.remove('active', 'prev', 'next', 'far-prev', 'far-next', 'hidden');

        // Calculate position relative to current
        let diff = index - currentImageIndex;

        // Handle wrap-around for infinite loop
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;

        // Apply appropriate class based on position
        if (diff === 0) {
            card.classList.add('active');
        } else if (diff === -1) {
            card.classList.add('prev');
        } else if (diff === 1) {
            card.classList.add('next');
        } else if (diff === -2) {
            card.classList.add('far-prev');
        } else if (diff === 2) {
            card.classList.add('far-next');
        } else {
            card.classList.add('hidden');
        }
    });
}

// Start auto-play for image carousel
function startImageAutoPlay() {
    // Clear any existing interval
    if (imageCarouselAutoPlayInterval) {
        clearInterval(imageCarouselAutoPlayInterval);
    }

    // Auto-advance every 2 seconds
    imageCarouselAutoPlayInterval = setInterval(() => {
        goToImage(currentImageIndex + 1, true);
    }, 2000);
}

// Stop auto-play
function stopImageAutoPlay() {
    if (imageCarouselAutoPlayInterval) {
        clearInterval(imageCarouselAutoPlayInterval);
        imageCarouselAutoPlayInterval = null;
    }
}

// ===================================
// VIDEO SECTION - HORIZONTAL GRID
// ===================================

let videos = [];

// Fetch videos from API
async function fetchVideos() {
    try {
        console.log('📡 Fetching videos...');
        
        // Use the new API service
        const result = await window.ApiService.getVideos();

        if (!result.success || !result.data || result.data.length === 0) {
            console.log('⚠️ No videos found');
            return;
        }

        // Sort by order ascending (order 1 first, then 2, 3...)
        const sorted = [...result.data].sort((a, b) => (a.order || 999) - (b.order || 999));

        // Store videos
        videos = sorted.map(v => ({
            youtubeId: v.youtubeVideoId,
            title: v.titleEn || 'Video',
            titleFr: v.titleFr || 'Vidéo',
            order: v.order || 0
        }));

        console.log('✅ Loaded ' + videos.length + ' videos from API');
        videos.forEach((v, i) => console.log(`  Video ${i + 1}: ${v.youtubeId} - ${v.title}`));

        // Build the video grid
        console.log('📹 About to call buildVideoGrid...');
        try {
            buildVideoGrid();
        } catch (gridError) {
            console.error('❌ Error in buildVideoGrid:', gridError);
        }
    } catch (err) {
        if (err instanceof window.ApiError) {
            console.error('❌ API Error fetching videos:', {
                message: err.message,
                statusCode: err.statusCode
            });
        } else {
            console.error('❌ Error fetching videos:', err);
        }
        // Could add user-visible error message here if needed
    }
}

// Current video index for carousel
let currentVideoIndex = 0;
// YouTube IFrame API players
let youtubePlayers = [];
let isYouTubeAPIReady = false;

// Load YouTube IFrame API
function loadYouTubeAPI() {
    if (window.YT) {
        onYouTubeIframeAPIReady();
        return;
    }

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
}

// Called automatically when YouTube API is ready
window.onYouTubeIframeAPIReady = function () {
    console.log('📺 YouTube API ready');
    isYouTubeAPIReady = true;
    if (videos.length > 0) {
        initializeYouTubePlayers();
    }
};

// Initialize YouTube players for all videos
function initializeYouTubePlayers() {
    if (!isYouTubeAPIReady) return;

    console.log('🎬 Initializing YouTube players...');
    youtubePlayers = [];

    videos.forEach((video, index) => {
        const playerId = `youtube-player-${index}`;
        const playerEl = document.getElementById(playerId);

        if (playerEl) {
            try {
                const player = new YT.Player(playerId, {
                    videoId: video.youtubeId,
                    playerVars: {
                        autoplay: index === 0 ? 1 : 0,
                        mute: 1,
                        rel: 0,
                        modestbranding: 1,
                        controls: 1,
                        fs: 1,
                        playsinline: 1
                    },
                    events: {
                        'onReady': (event) => {
                            if (index === 0) {
                                event.target.playVideo();
                            }
                        }
                    }
                });
                youtubePlayers[index] = player;
            } catch (err) {
                console.error(`Error creating player ${index}:`, err);
            }
        }
    });
}

// Build coverflow-style video carousel
function buildVideoGrid() {
    console.log('🔧 Building video carousel...');

    const track = document.getElementById('video-track');
    const pagination = document.getElementById('video-pagination');
    const titleDisplay = document.getElementById('video-current-title');

    console.log('📍 Track element:', track);
    console.log('📍 Pagination element:', pagination);

    if (!track) {
        console.error('❌ Video track container not found');
        return;
    }

    if (videos.length === 0) {
        console.log('⚠️ No videos to display');
        return;
    }

    console.log('📹 Creating carousel for', videos.length, 'videos');

    // Clear existing content
    track.innerHTML = '';
    if (pagination) pagination.innerHTML = '';

    // Create video cards
    videos.forEach((video, index) => {
        console.log(`  Creating card ${index + 1}: ${video.youtubeId}`);

        const title = currentLanguage === 'fr' ? video.titleFr : video.title;

        const card = document.createElement('div');
        card.className = 'video-card';
        card.dataset.index = index;

        card.innerHTML = `
            <div class="video-card-inner">
                <div class="video-wrapper">
                    <div id="youtube-player-${index}" class="youtube-player"></div>
                </div>
                <div class="video-card-title">${title}</div>
            </div>
        `;

        // Click on card to go to that video
        card.addEventListener('click', () => {
            if (index !== currentVideoIndex) {
                goToVideo(index);
            }
        });

        track.appendChild(card);

        // Create pagination dot
        if (pagination) {
            const dot = document.createElement('button');
            dot.className = 'video-dot';
            dot.dataset.index = index;
            dot.setAttribute('aria-label', `Go to video ${index + 1}`);
            dot.addEventListener('click', () => goToVideo(index));
            pagination.appendChild(dot);
        }
    });

    // Set up navigation buttons
    const prevBtn = document.getElementById('video-prev');
    const nextBtn = document.getElementById('video-next');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            goToVideo(currentVideoIndex - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            goToVideo(currentVideoIndex + 1);
        });
    }

    // Initialize first video as active
    currentVideoIndex = 0;
    updateCarouselState();

    console.log('✅ Video carousel built with ' + videos.length + ' videos');

    // Load YouTube API and initialize players
    loadYouTubeAPI();
}

// Navigate to specific video
function goToVideo(index) {
    // Wrap around for infinite loop effect
    if (index < 0) {
        index = videos.length - 1;
    } else if (index >= videos.length) {
        index = 0;
    }

    // Pause current video
    if (youtubePlayers[currentVideoIndex] && youtubePlayers[currentVideoIndex].pauseVideo) {
        try {
            youtubePlayers[currentVideoIndex].pauseVideo();
        } catch (err) {
            console.log('Could not pause video:', err);
        }
    }

    currentVideoIndex = index;
    updateCarouselState();

    // Play new video (unmute after first autoplay)
    if (youtubePlayers[currentVideoIndex] && youtubePlayers[currentVideoIndex].playVideo) {
        try {
            youtubePlayers[currentVideoIndex].unMute();
            youtubePlayers[currentVideoIndex].playVideo();
        } catch (err) {
            console.log('Could not play video:', err);
        }
    }
}

// Update carousel visual state
function updateCarouselState() {
    const cards = document.querySelectorAll('.video-card');
    const dots = document.querySelectorAll('.video-dot');
    const titleDisplay = document.getElementById('video-current-title');
    const total = videos.length;

    cards.forEach((card, index) => {
        // Remove all position classes
        card.classList.remove('active', 'prev', 'next', 'far-prev', 'far-next', 'hidden');

        // Calculate position relative to current
        let diff = index - currentVideoIndex;

        // Handle wrap-around for infinite loop
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;

        // Apply appropriate class based on position
        if (diff === 0) {
            card.classList.add('active');
        } else if (diff === -1) {
            card.classList.add('prev');
        } else if (diff === 1) {
            card.classList.add('next');
        } else if (diff === -2) {
            card.classList.add('far-prev');
        } else if (diff === 2) {
            card.classList.add('far-next');
        } else {
            card.classList.add('hidden');
        }
    });

    // Update pagination dots
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentVideoIndex);
    });

    // Update title display
    if (titleDisplay && videos[currentVideoIndex]) {
        const video = videos[currentVideoIndex];
        titleDisplay.textContent = currentLanguage === 'fr' ? video.titleFr : video.title;
    }
}

// Update video titles when language changes
function updateVideoDisplay() {
    if (videos.length === 0) return;

    const cards = document.querySelectorAll('.video-card');
    const titleDisplay = document.getElementById('video-current-title');

    cards.forEach((card, index) => {
        const video = videos[index];
        if (video) {
            const titleEl = card.querySelector('.video-card-title');
            const title = currentLanguage === 'fr' ? video.titleFr : video.title;

            if (titleEl) titleEl.textContent = title;
        }
    });

    // Update main title display
    if (titleDisplay && videos[currentVideoIndex]) {
        const video = videos[currentVideoIndex];
        titleDisplay.textContent = currentLanguage === 'fr' ? video.titleFr : video.title;
    }
}

// ===================================
// API INTEGRATION
// ===================================


// Fetch and update statistics
async function fetchStatistics() {
    try {
        // Use the new API service
        const result = await window.ApiService.getStats();
        
        if (result.success && result.data) {
            const stats = result.data;

            // Update stat numbers in hero section
            const statNumbers = document.querySelectorAll('.stat-number.counter');
            if (statNumbers.length >= 3) {
                // Update data-target attributes and display values directly
                statNumbers[0].dataset.target = stats.internationalCongress.value;
                statNumbers[0].textContent = stats.internationalCongress.value + '+';
                
                statNumbers[1].dataset.target = stats.symposium.value;
                statNumbers[1].textContent = stats.symposium.value + '+';
                
                statNumbers[2].dataset.target = stats.satisfiedCompanies.value;
                statNumbers[2].textContent = stats.satisfiedCompanies.value + '+';
            }
            
            console.log('✅ Statistics updated successfully');
        }
    } catch (error) {
        if (error instanceof window.ApiError) {
            console.error('❌ API Error fetching statistics:', {
                message: error.message,
                statusCode: error.statusCode
            });
        } else {
            console.error('❌ Error fetching statistics:', error);
        }
        // Keep default values if fetch fails
    }
}
// Fetch partner logos from API
async function fetchPartners() {
    try {
        // Use the new API service
        const result = await window.ApiService.getPartners();
        
        if (result.success && result.data && result.data.length > 0) {
            // Store partners data globally
            partnersData = result.data;

            // Reinitialize infinite scroll with new partners
            initializeInfiniteScroll();

            console.log(`✅ Loaded ${partnersData.length} partners from API`);
        }
    } catch (error) {
        if (error instanceof window.ApiError) {
            console.error('❌ API Error fetching partners:', {
                message: error.message,
                statusCode: error.statusCode
            });
        } else {
            console.error('❌ Error fetching partners:', error);
        }
        // Keep fallback logos if fetch fails
        console.log('⚠️ Using fallback partner logos');
    }
}

// Submit contact form
async function submitContactForm(formData) {
    try {
        // Use the new API service with built-in validation
        const result = await window.ApiService.submitContact(formData);
        console.log('✅ Contact form submitted successfully');
        return result;
    } catch (error) {
        if (error instanceof window.ApiError) {
            console.error('❌ API Error submitting contact form:', {
                message: error.message,
                statusCode: error.statusCode,
                response: error.response
            });
        } else {
            console.error('❌ Error submitting contact form:', error);
        }
        throw error;
    }
}

// Initialize contact form
function initializeContactForm() {
    const form = document.querySelector('.contact-form');
    if (!form) return;

    // Add error message container if it doesn't exist
    let errorContainer = form.querySelector('.form-error-message');
    if (!errorContainer) {
        errorContainer = document.createElement('div');
        errorContainer.className = 'form-error-message';
        errorContainer.style.cssText = `
            display: none;
            margin: 15px 0;
            padding: 12px 15px;
            background: linear-gradient(135deg, #fef2f2, #fee2e2);
            border-left: 4px solid #ef4444;
            border-radius: 8px;
            color: #991b1b;
            font-size: 14px;
        `;
        form.insertBefore(errorContainer, form.querySelector('.submit-btn'));
    }

    // Add success message container if it doesn't exist
    let successContainer = form.querySelector('.form-success-message');
    if (!successContainer) {
        successContainer = document.createElement('div');
        successContainer.className = 'form-success-message';
        successContainer.style.cssText = `
            display: none;
            margin: 15px 0;
            padding: 12px 15px;
            background: linear-gradient(135deg, #f0fdf4, #dcfce7);
            border-left: 4px solid #10b981;
            border-radius: 8px;
            color: #065f46;
            font-size: 14px;
        `;
        form.insertBefore(successContainer, form.querySelector('.submit-btn'));
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Hide previous messages
        errorContainer.style.display = 'none';
        successContainer.style.display = 'none';

        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.querySelector('span').textContent;

        // Get form values
        const fullName = form.querySelector('#name').value.trim();
        const [firstName, ...lastNameParts] = fullName.split(' ');
        const lastName = lastNameParts.join(' ') || firstName;

        const formData = {
            firstName: firstName,
            lastName: lastName,
            email: form.querySelector('#email').value.trim(),
            phone: form.querySelector('#phone').value.trim() || undefined,
            companyName: form.querySelector('#company').value.trim() || undefined,
            subject: form.querySelector('#subject').value.trim(),
            message: form.querySelector('#message').value.trim(),
            language: currentLanguage
        };

        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = currentLanguage === 'fr' ? 'Envoi en cours...' : 'Sending...';

        try {
            const result = await submitContactForm(formData);

            if (result.success) {
                // Success message
                successContainer.innerHTML = currentLanguage === 'fr' 
                    ? '<strong>✓ Message envoyé avec succès!</strong><br>Nous vous répondrons dans les plus brefs délais.'
                    : '<strong>✓ Message sent successfully!</strong><br>We will get back to you as soon as possible.';
                successContainer.style.display = 'block';
                
                submitBtn.querySelector('span').textContent = currentLanguage === 'fr' ? '✓ Envoyé!' : '✓ Sent!';
                submitBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';

                // Reset form after 2 seconds
                setTimeout(() => {
                    form.reset();
                    submitBtn.disabled = false;
                    submitBtn.querySelector('span').textContent = originalText;
                    submitBtn.style.background = '';
                    successContainer.style.display = 'none';
                }, 3000);
            } else {
                throw new Error(result.message || 'Failed to send message');
            }
        } catch (error) {
            // Error message with details
            let errorMsg = '';
            
            if (error instanceof window.ApiError) {
                // Handle API validation errors
                if (error.statusCode === 400 && error.response?.errors) {
                    errorMsg = error.response.errors.join('<br>');
                } else if (error.statusCode === 429) {
                    errorMsg = currentLanguage === 'fr' 
                        ? 'Trop de tentatives. Veuillez réessayer dans quelques minutes.'
                        : 'Too many attempts. Please try again in a few minutes.';
                } else if (error.statusCode === 0) {
                    errorMsg = currentLanguage === 'fr'
                        ? 'Pas de connexion internet. Veuillez vérifier votre connexion.'
                        : 'No internet connection. Please check your connection.';
                } else {
                    errorMsg = error.message;
                }
            } else {
                errorMsg = currentLanguage === 'fr'
                    ? 'Une erreur est survenue. Veuillez réessayer.'
                    : 'An error occurred. Please try again.';
            }

            errorContainer.innerHTML = `<strong>✗ ${currentLanguage === 'fr' ? 'Erreur' : 'Error'}:</strong><br>${errorMsg}`;
            errorContainer.style.display = 'block';
            
            submitBtn.querySelector('span').textContent = currentLanguage === 'fr' ? 'Réessayer' : 'Try again';
            submitBtn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';

            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.querySelector('span').textContent = originalText;
                submitBtn.style.background = '';
            }, 3000);

            console.error('Contact form error:', error);
        }
    });
}

// ===================================
// MOBILE MENU
// ===================================
function initializeMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mobileSidebar = document.getElementById('mobile-sidebar');
    const overlay = document.getElementById('mobile-sidebar-overlay');

    if (!menuToggle || !mobileSidebar) return;

    function openMenu() {
        menuToggle.classList.add('active');
        mobileSidebar.classList.add('active');
        if (overlay) overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        menuToggle.classList.remove('active');
        mobileSidebar.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Toggle menu on hamburger click
    menuToggle.addEventListener('click', () => {
        if (mobileSidebar.classList.contains('active')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    // Close menu when clicking a mobile nav link
    mobileSidebar.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Close menu on overlay click
    if (overlay) {
        overlay.addEventListener('click', closeMenu);
    }

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileSidebar.classList.contains('active')) {
            closeMenu();
        }
    });
}

// ===================================
// STICKY QUOTE BUTTON - FOOTER AVOIDANCE
// ===================================
function initializeStickyButtonFooterAvoidance() {
    const stickyBtn = document.querySelector('.sticky-quote-btn');
    const footer = document.querySelector('.footer');

    if (!stickyBtn || !footer) return;

    const defaultBottom = 32; // 2rem in px
    const gap = 16; // gap between button and footer

    function updateButtonPosition() {
        const footerRect = footer.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const btnHeight = stickyBtn.offsetHeight;

        // Check if footer is visible in viewport
        if (footerRect.top < windowHeight) {
            // Footer is visible — push button above it
            const footerVisibleHeight = windowHeight - footerRect.top;
            const newBottom = footerVisibleHeight + gap;
            stickyBtn.style.bottom = newBottom + 'px';
        } else {
            // Footer not visible — use default position
            stickyBtn.style.bottom = defaultBottom + 'px';
        }
    }

    window.addEventListener('scroll', updateButtonPosition, { passive: true });
    window.addEventListener('resize', updateButtonPosition, { passive: true });
    updateButtonPosition();
}


// ===========================================
// COUNTER DISPLAY (No Animation)
// ===========================================
function initializeCounters() {
    const counters = document.querySelectorAll('.counter');
    
    if (counters.length === 0) return;
    
    // Display target values directly without animation
    counters.forEach(counter => {
        const target = parseInt(counter.dataset.target);
        if (!isNaN(target)) {
            counter.textContent = target + '+';
            counter.classList.add('completed');
        }
    });
}

// ===========================================
// SCROLL REVEAL ANIMATIONS
// ===========================================
function initializeScrollReveal() {
    const revealElements = document.querySelectorAll(
        '.reveal-fade-in, .reveal-fade-up, .reveal-slide-left, .reveal-scale'
    );
    
    if (revealElements.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add revealed class to trigger animation
                entry.target.classList.add('revealed');
                // Optionally stop observing after reveal
                // observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -100px 0px'
    });
    
    revealElements.forEach(el => observer.observe(el));
}





// ===================================
// INITIALIZE APP
// ===================================
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize all components
    initializeMobileMenu();
    initializeLanguageSwitcher();
    initializeScrollAnimations();
    initializeServiceCards();
    initializeSmoothScroll();
    initializeScrollSpy();
    initializeZelijScroll();
    initializeContactForm();
    initializeStickyButtonFooterAvoidance();
    
    // ✨ NEW: Initialize counter and reveal animations
    initializeCounters();
    initializeScrollReveal();

    // Initialize image carousel
    buildImageCarousel();

    // Fetch data from API first, then initialize
    await Promise.all([
        fetchStatistics(),
        fetchVideos(),
        fetchPartners()
    ]);

    // Initialize infinite scroll after partners are fetched
    initializeInfiniteScroll();

    // Preload images after data is loaded
    preloadImages();

    console.log('✨ Makeplus Portfolio initialized with animations');
});
// Handle page visibility for performance
document.addEventListener('visibilitychange', () => {
    const scrollElements = document.querySelectorAll('.clients-scroll, .zelij-scroll');

    scrollElements.forEach(el => {
        if (document.hidden) {
            el.style.animationPlayState = 'paused';
        } else {
            el.style.animationPlayState = 'running';
        }
    });

});

// ===================================
// QUOTE REQUEST POPUP
// ===================================

function initializeQuotePopup() {
    const popupOverlay = document.getElementById('quote-popup-overlay');
    const quoteBtn = document.getElementById('sticky-quote-btn');
    const closeBtn = document.getElementById('quote-popup-close');
    const quoteForm = document.getElementById('quote-form');
    const eventTypeSelect = document.getElementById('quote-event-type');
    const otherEventGroup = document.getElementById('quote-other-event-group');
    const otherEventInput = document.getElementById('quote-other-event');
    
    // Open popup
    function openQuotePopup() {
        popupOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scroll
        
        // Update select options text based on current language
        updateSelectOptions();
    }
    
    // Close popup
    function closeQuotePopup() {
        popupOverlay.classList.remove('active');
        document.body.style.overflow = '';
        quoteForm.reset();
        otherEventGroup.style.display = 'none';
    }
    
    // Update select options based on current language
    function updateSelectOptions() {
        const options = eventTypeSelect.querySelectorAll('option');
        options.forEach(option => {
            if (option.dataset.fr && option.dataset.en) {
                option.textContent = currentLanguage === 'fr' ? option.dataset.fr : option.dataset.en;
            }
        });
    }
    
    // Event listeners
    quoteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openQuotePopup();
    });
    
    closeBtn.addEventListener('click', closeQuotePopup);
    
    // Close on overlay click
    popupOverlay.addEventListener('click', (e) => {
        if (e.target === popupOverlay) {
            closeQuotePopup();
        }
    });
    
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && popupOverlay.classList.contains('active')) {
            closeQuotePopup();
        }
    });
    
    // Show/hide "other" event type field
    eventTypeSelect.addEventListener('change', () => {
        if (eventTypeSelect.value === 'other') {
            otherEventGroup.style.display = 'block';
            otherEventInput.required = true;
        } else {
            otherEventGroup.style.display = 'none';
            otherEventInput.required = false;
            otherEventInput.value = '';
        }
    });
    
    // Handle form submission
    quoteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = quoteForm.querySelector('.submit-btn');
        const originalText = submitBtn.querySelector('span').textContent;
        
        // Get form data
        const formData = {
            company: document.getElementById('quote-company').value.trim(),
            person: document.getElementById('quote-person').value.trim(),
            phone: document.getElementById('quote-phone').value.trim(),
            eventType: eventTypeSelect.options[eventTypeSelect.selectedIndex].textContent,
            otherEvent: document.getElementById('quote-other-event').value.trim(),
            description: document.getElementById('quote-description').value.trim(),
            type: 'quote' // Mark as quote request
        };
        
        // Validation
        if (!formData.company || !formData.person || !formData.phone || !formData.eventType || !formData.description) {
            alert(currentLanguage === 'fr' ? 'Veuillez remplir tous les champs obligatoires.' : 'Please fill in all required fields.');
            return;
        }
        
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.querySelector('span').textContent = currentLanguage === 'fr' ? 'Envoi en cours...' : 'Sending...';
        
        try {
            const result = await submitContactForm(formData);
            
            if (result.success) {
                // Success
                submitBtn.querySelector('span').textContent = currentLanguage === 'fr' ? ' Demande envoy�e!' : ' Request sent!';
                submitBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
                
                // Reset after delay
                setTimeout(() => {
                    closeQuotePopup();
                    submitBtn.disabled = false;
                    submitBtn.querySelector('span').textContent = originalText;
                    submitBtn.style.background = '';
                    quoteForm.reset();
                }, 2000);
            } else {
                throw new Error('Submission failed');
            }
        } catch (error) {
            console.error('Error submitting quote request:', error);
            submitBtn.querySelector('span').textContent = currentLanguage === 'fr' ? ' Erreur - R�essayez' : ' Error - Try again';
            submitBtn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
            
            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.querySelector('span').textContent = originalText;
                submitBtn.style.background = '';
            }, 3000);
        }
    });
    
    // Update select options when language changes
    const langButtons = document.querySelectorAll('.lang-btn');
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            setTimeout(updateSelectOptions, 100);
        });
    });
}

// Initialize quote popup when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeQuotePopup);
} else {
    initializeQuotePopup();
}

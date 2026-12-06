// ==========================================================
// Media IDs
// ==========================================================
const videoPlaylists = {
    gaming:  ["bYDxZb0wbc0", "U0eDTm9f5xM", "q6FpoFk7X1M", "xfTHRW5aM3k"],
    essays:  ["9831abC4p3k", "khIMDDhyvWk", "psvWJSydGG8", "Dy1_tpiHBSI"],
    variety: ["L8VFOwF0zCM", "_pTZMcX7424"]
};

// SoundCloud track ids
const tracks = [
    { id: "2397261975", title: "hesitations" },
    { id: "2446666644", title: "the lady's death" },
    { id: "2397262869", title: "GHOST ICON!" },
    { id: "2397260553", title: "insert your heart here" },
    { id: "2397261024", title: "Rosé" },
];

// ==========================================================
// AMBIENT ANIMATION
// ==========================================================

// INFINITE SUN RAYS ROTATION LOOP
gsap.to(".rays", {
    rotation: 360,
    duration: 25,
    ease: "none",
    repeat: -1      
});

// INFINITE SCROLL ARROW BOUNCE LOOP
gsap.to(".scroll-arrow", {
    y: 15, 
    duration: 1,
    ease: "power1.inOut",
    yoyo: true,    
    repeat: -1
});

// INFINITE CLOUD HORIZONTAL DRIFT LOOPS
// Loops them across the screen width smoothly
gsap.fromTo(".cloud-one .cloud-drift-wrapper", 
    { x: -200 }, 
    { x: window.innerWidth + 200, duration: 25, ease: "none", repeat: -1, delay: -5 }
);

gsap.fromTo(".cloud-two .cloud-drift-wrapper", 
    { x: -200 }, 
    { x: window.innerWidth + 200, duration: 40, ease: "none", repeat: -1, delay: -15 }
);

gsap.fromTo(".cloud-three .cloud-drift-wrapper", 
    { x: -200 }, 
    { x: window.innerWidth + 200, duration: 50, ease: "none", repeat: -1, delay: -25 }
);
gsap.fromTo(".cloud-four .cloud-drift-wrapper", 
    { x: -200 }, 
    { x: window.innerWidth + 200, duration: 30, ease: "none", repeat: -1 }
);
gsap.fromTo(".cloud-five .cloud-drift-wrapper", 
    { x: -200 }, 
    { x: window.innerWidth + 200, duration: 40, ease: "none", repeat: -1 }
);

// INFINITE WAVE LAYER BOBBING ENGINE
// Backdrop Wave: Slow, deep background rolling cycle
gsap.to(".wave-backdrop .wave-drift-wrapper", {
    x: "-80px",       
    duration: 9,
    ease: "power1.out",  
    yoyo: true,       
    repeat: -1        
});

// Middle Wave: Average speed mid-layer current
gsap.to(".wave-middle .wave-drift-wrapper", {
    x: "-80px",
    duration: 6.5,
    ease: "power1.out",
    yoyo: true,   
    repeat: -1
});

// Foreground Wave: Breezy, fast-moving shore line flow
gsap.to(".wave-foreground .wave-drift-wrapper", {
    x: "-80px",
    duration: 4,
    ease: "power1.out",
    yoyo: true,   
    repeat: -1

});

// ==========================================================
// SCROLL: pin the surface so the next section slides over them
// ==========================================================
gsap.registerPlugin(ScrollTrigger);

[".surface"].forEach((section) => {
    ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom top",
        pin: true,
        pinSpacing: false,
        anticipatePin: 1
    });
});

// ==========================================================
// INTRO + REVEAL ANIMATIONS
// ==========================================================
// Anything with data-reveal pops in when its section scrolls into view
document.querySelectorAll("[data-reveal]").forEach((element) => {
    gsap.fromTo(element,
        { y: 50, opacity: 0 },
        {
            y: 0, opacity: 1,
            duration: 1.5,
            ease: "circ.out",
            scrollTrigger: {
                trigger: element.closest("section"),
                start: "top 80%",
                end: "bottom 20%",
                toggleActions: "restart pause resume pause"
            }
        }
    );
});

// ==========================================================
// MOUSE PARALLAX: every element with data-speed follows the cursor
// (bigger number = moves less)
// ==========================================================
const parallaxLayers = document.querySelectorAll("[data-speed]");

document.addEventListener("mousemove", (event) => {
    const mouseX = innerWidth / 2 - event.clientX;
    const mouseY = innerHeight / 2 - event.clientY;

    parallaxLayers.forEach((layer) => {
        const speed = parseFloat(layer.dataset.speed);
        gsap.to(layer, {
            x: mouseX / speed,
            y: mouseY / speed,
            duration: 0.3,
            ease: "power1.out",
            overwrite: "auto"
        });
    });
});

// ==========================================================
// SCROLL BUTTON: once clicked scroll into underwater
// ==========================================================
const scrollArrow = document.querySelector(".scroll-arrow");

if (scrollArrow) {
    scrollArrow.addEventListener("click", () => {
        // Smoothly scrolls your window viewport directly down to the underwater container boundary
        scrollToUnderwater();
    });
}

// ==========================================================
// CAROUSEL: one reusable function for BOTH the video and song players
// panelId  -> which tab panel it lives in
// getItems -> returns the current list of things to cycle through
// showItem -> what to do with the current item (set an iframe, etc.)
// ==========================================================
function setupCarousel(panelId, getItems, showItem) {
    const panel = document.getElementById(panelId);
    const prevBtn = panel.querySelector(".prev-btn");
    const nextBtn = panel.querySelector(".next-btn");
    const currentText = panel.querySelector(".index-current");
    const totalText = panel.querySelector(".index-total");
    let index = 0;

    function render() {
        const items = getItems();
        showItem(items[index]);
        currentText.textContent = index + 1;
        totalText.textContent = items.length;
    }

    function move(step) {
        const length = getItems().length;
        index = (index + step + length) % length; // wraps around at both ends
        render();
    }

    prevBtn.addEventListener("click", () => move(-1));
    nextBtn.addEventListener("click", () => move(1));
    render();

    return {
        reset() { index = 0; render(); }
    };
}

// ---------- YouTube ----------
const videoPlayer = document.getElementById("video-player");
let currentCategory = "gaming";

const videoCarousel = setupCarousel(
    "youtube",
    () => videoPlaylists[currentCategory],
    (videoId) => {
        videoPlayer.src = `https://www.youtube.com/embed/${videoId}`;
    }
);

document.querySelectorAll(".category-btn").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".category-btn").forEach((b) => b.classList.remove("active"));
        button.classList.add("active");

        currentCategory = button.dataset.category;
        videoCarousel.reset(); // start the new playlist from video 1
    });
});

// ---------- SoundCloud ----------
const songPlayer = document.getElementById("song-player");
const trackTitle = document.getElementById("track-title");

function soundcloudSrc(trackId) {
    // The player needs the track's API address, encoded to sit inside the "url=" part
    const trackUrl = `https://api.soundcloud.com/tracks/soundcloud%3Atracks%3A${trackId}`;
    return "https://w.soundcloud.com/player/?url=" + encodeURIComponent(trackUrl) +
        "&color=%23ff5500&auto_play=false&hide_related=false&show_comments=true" +
        "&show_user=true&show_reposts=false&show_teaser=true&visual=true";
}

setupCarousel(
    "music",
    () => tracks,
    (track) => {
        songPlayer.src = soundcloudSrc(track.id);
        trackTitle.textContent = track.title;
    }
);

// ==========================================================
// CODING TAB: project cards reveal as you scroll
// Runs the first time the Coding tab opens. It has to wait, because
// ScrollTrigger can only measure elements that are visible.
// ==========================================================
let codingReady = false;

// Sprite sheets are big, so each one is only loaded when its card appears
function loadSprite(card) {
    const sprite = card.querySelector("[data-sprite]");
    if (sprite && !sprite.style.backgroundImage) {
        sprite.style.backgroundImage = `url(${sprite.dataset.sprite})`;
    }
}

function setupCodingTab() {
    if (codingReady) return; // only set up once
    codingReady = true;

    const cards = gsap.utils.toArray(".showreel-item");
    const arrow = document.getElementById("coding-arrow");

    // 1. Start every card hidden and slightly lower
    gsap.set(cards, { opacity: 0, y: 60 });

    // 2. Reveal each card once, when its top reaches 80% of the screen height
    cards.forEach((card, index) => {
        ScrollTrigger.create({
            trigger: card,
            start: "top 80%",
            once: true,
            onEnter: () => {
                gsap.to(card, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
                loadSprite(card);

                // The "scroll down" arrow has done its job after the first card
                if (index === 0) {
                    gsap.to(arrow, { opacity: 0, duration: 0.4, onComplete: () => { arrow.style.display = "none"; } });
                }
            }
        });
    });

    // 3. Clicking the arrow scrolls to the first project
    arrow.addEventListener("click", () => {
        cards[0].scrollIntoView({ behavior: "smooth", block: "center" });
    });
}

// ==========================================================
// TABS: show one panel at a time
// ==========================================================
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

// Reloading a hidden iframe stops its audio/video, so media doesn't keep playing in the background
function stopHiddenMedia() {
    [videoPlayer, songPlayer].forEach((iframe) => {
        if (iframe.closest(".tab-panel").classList.contains("hidden")) {
            iframe.src = iframe.src;
        }
    });
}

tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
        tabButtons.forEach((b) => b.classList.toggle("active", b === button));
        tabPanels.forEach((p) => p.classList.toggle("hidden", p.id !== button.dataset.tab));
        stopHiddenMedia();
        if (button.dataset.tab === "coding") setupCodingTab();
        scrollToUnderwater();
    });
});


// ==========================================================
// MISC: scrollTo
// ==========================================================
function scrollToUnderwater(){
    document.querySelector(".underwater").scrollIntoView({ 
            behavior: "smooth" 
        });
}
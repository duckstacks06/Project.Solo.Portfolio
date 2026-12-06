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
// DYNAMIC NAME
// ==========================================================
const names = ["duckstacks", "larpy fd", "occasionally online"];
let currentIndex = 0;

function flipName() {
    gsap.to(".dynamic-name", {
        onComplete: () => {
            // Cycle to the next handle in the array index
            currentIndex = (currentIndex + 1) % names.length;
            const nextName = names[currentIndex];
            
            const nameSpan = document.querySelector(".dynamic-name");
            if (nameSpan) {
                nameSpan.textContent = nextName;
            }
            
            // Move the text back down and fade it back up into view
            gsap.fromTo(".dynamic-name", 
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.4 }
            );
        }
    });
}

// Automatically triggers the name-flip cycle every 3 seconds
setInterval(flipName, 3000);

// ==========================================================
// AMBIENT ANIMATION (surface scene)
// Every looping tween is saved in surfaceTweens, so they can all be
// paused while the underwater section covers the surface.
// ==========================================================
const surfaceTweens = [];
const loop = (tween) => { surfaceTweens.push(tween); return tween; };
const duckTimeline = gsap.timeline({ repeat: -1, yoyo: true });

// Sun rays spin
loop(gsap.to(".rays", { rotation: 360, duration: 25, ease: "none", repeat: -1 }));

// The scroll arrow on the surface bounces (the coding tab's arrow is handled in setupCodingTab)
loop(gsap.to(".scroll-arrow:not(.tab-intro-arrow)", { y: 15, duration: 1, ease: "power1.inOut", yoyo: true, repeat: -1 }));

// DUCKKKK
duckTimeline.to(".duck-graphic", {
    y: 15,        
    rotation: 15,    
    duration: 1.5,
    ease: "sine.inOut"   
});

// Clouds drift across the screen: [cloud, seconds per crossing, start offset]
[
    [".cloud-one",   25, -5],
    [".cloud-two",   40, -15],
    [".cloud-three", 50, -25],
    [".cloud-four",  30, -12],
    [".cloud-five",  40, -30]
].forEach(([cloud, duration, delay]) => {
    const wrapper = document.querySelector(`${cloud} .cloud-drift-wrapper`);
    if (!wrapper) return;
    const tween = loop(gsap.fromTo(wrapper,
    { x: -400 },
    {
        x: () => window.innerWidth + 400,
        duration,
        ease: "none",
        repeat: -1,
        delay,
        invalidateOnRefresh: true,
        onRepeat() {
            console.log(cloud, "repeated at x:", gsap.getProperty(wrapper, "x"));
        }
    }
));

    loop(gsap.fromTo(wrapper,
        { x: -400 },
        {
            x: () => window.innerWidth + 400,
            duration,
            ease: "none",
            repeat: -1,
            delay,
            invalidateOnRefresh: true
            
        }
    ));
});

// Waves roll back and forth: [wave, seconds per roll]
[
    [".wave-backdrop",   9],
    [".wave-middle",     6.5],
    [".wave-foreground", 4]
].forEach(([wave, duration]) => {
    loop(gsap.to(`${wave} .wave-drift-wrapper`, { x: "-80px", duration, ease: "power1.out", yoyo: true, repeat: -1 }));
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
// PAUSE THE SURFACE WHEN IT IS COVERED
// Once the underwater section fills the screen, nobody can see the
// clouds, waves and sun, so there is no reason to keep animating them.
// ==========================================================
let surfaceActive = true;

function setSurfaceActive(active) {
    surfaceActive = active;
    surfaceTweens.forEach((tween) => (active ? tween.resume() : tween.pause()));
}

ScrollTrigger.create({
    trigger: ".underwater",
    start: "top top",
    onEnter: () => setSurfaceActive(false),
    onLeaveBack: () => setSurfaceActive(true)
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
    if (!surfaceActive) return; // the surface is covered, so there is nothing to move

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

// ---------- Players: only loaded when they are needed ----------
// An embedded YouTube or SoundCloud player is heavy (tens of MB of RAM each).
// An iframe only gets its real address while its tab is open and the underwater
// section is close. Otherwise it points at "about:blank" (an empty page).
const videoPlayer = document.getElementById("video-player");
const songPlayer = document.getElementById("song-player");
const trackTitle = document.getElementById("track-title");
let underwaterNear = false;

function syncPlayers() {
    [videoPlayer, songPlayer].forEach((iframe) => {
        const tabIsOpen = !iframe.closest(".tab-panel").classList.contains("hidden");
        const shouldLoad = underwaterNear && tabIsOpen && iframe.dataset.src;
        const wanted = shouldLoad ? iframe.dataset.src : "about:blank";
        if (iframe.getAttribute("src") !== wanted) iframe.setAttribute("src", wanted);
    });
}

// Start loading the players a little before the underwater section arrives
ScrollTrigger.create({
    trigger: ".underwater",
    start: "top 60%",
    once: true,
    onEnter: () => { underwaterNear = true; syncPlayers(); }
});

// ---------- YouTube ----------
let currentCategory = "gaming";

const videoCarousel = setupCarousel(
    "youtube",
    () => videoPlaylists[currentCategory],
    (videoId) => {
        videoPlayer.dataset.src = `https://www.youtube.com/embed/${videoId}`;
        syncPlayers();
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
        songPlayer.dataset.src = soundcloudSrc(track.id);
        trackTitle.textContent = track.title;
        syncPlayers();
    }
);

// ==========================================================
// CODING TAB: project cards reveal as you scroll
// Runs the first time the Coding tab opens. It has to wait, because
// ScrollTrigger can only measure elements that are visible.
// ==========================================================
let codingReady = false;

// Sprite sheets are big, so a sprite is only loaded once its card has appeared,
// and it is unloaded again when you leave the Coding tab.
function loadSprite(card) {
    const sprite = card.querySelector("[data-sprite]");
    if (sprite && !sprite.style.backgroundImage) {
        sprite.style.backgroundImage = `url(${sprite.dataset.sprite})`;
    }
}

function loadRevealedSprites() {
    document.querySelectorAll(".showreel-item.is-revealed").forEach(loadSprite);
}

function unloadSprites() {
    document.querySelectorAll(".sprite-player").forEach((sprite) => {
        sprite.style.backgroundImage = "";
    });
}

function setupCodingTab() {
    if (codingReady) return; // only set up once
    codingReady = true;

    const cards = gsap.utils.toArray(".showreel-item");
    const arrow = document.getElementById("tab-intro-arrow");
    const arrowBounce = gsap.to(arrow, { y: 15, duration: 1, ease: "power1.inOut", yoyo: true, repeat: -1 });

    // 1. Start every card hidden and slightly lower
    gsap.set(cards, { opacity: 0, y: 60 });

    // 2. Reveal each card once, when its top reaches 80% of the screen height
    cards.forEach((card, index) => {
        ScrollTrigger.create({
            trigger: card,
            start: "top 80%",
            once: true,
            onEnter: () => {
                card.classList.add("is-revealed");
                gsap.to(card, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
                loadSprite(card);

                // The "scroll down" arrow has done its job after the first card
                if (index === 0) {
                    gsap.to(arrow, { opacity: 0, duration: 0.4, onComplete: () => { arrowBounce.kill(); arrow.style.display = "none"; } });
                }
            }
        });
    });

    // 3. Pause each sprite animation while it is off screen
    const spriteWatcher = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            entry.target.style.animationPlayState = entry.isIntersecting ? "running" : "paused";
        });
    });
    document.querySelectorAll(".sprite-player").forEach((sprite) => spriteWatcher.observe(sprite));

    // 4. Clicking the arrow scrolls to the first project
    arrow.addEventListener("click", () => {
        cards[0].scrollIntoView({ behavior: "smooth", block: "center" });
    });
}

// ==========================================================
// TABS: show one panel at a time
// ==========================================================
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
        tabButtons.forEach((b) => b.classList.toggle("active", b === button));
        tabPanels.forEach((p) => p.classList.toggle("hidden", p.id !== button.dataset.tab));

        underwaterNear = true;
        syncPlayers(); // loads the open tab's player, empties the others

        if (button.dataset.tab === "coding") {
            setupCodingTab();
            loadRevealedSprites();
        } else {
            unloadSprites(); // free the sprite sheets' memory
        }

        scrollToUnderwater();
    });
});

// ==========================================================
// SHARED TAB INTROS
// ==========================================================

// Bounce only the tab intro arrows cleanly (no conflicting entrance tween on y)
gsap.to(".tab-intro-arrow", {
    y: 15,
    duration: 1,
    ease: "power1.inOut",
    yoyo: true,
    repeat: -1
});

// Smooth scroll from each tab intro arrow to its content
document.querySelectorAll(".tab-intro-arrow").forEach((arrow) => {
    arrow.addEventListener("click", () => {
        const target = document.querySelector(arrow.dataset.target);
        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
});

function animateTabIntroText(panel) {
    if (!panel) return;
    const textItems = panel.querySelectorAll(".tab-intro > :not(.tab-intro-arrow)");
    if (!textItems.length) return;

    gsap.fromTo(
        textItems,
        { opacity: 0, y: 18 },
        {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform"
        }
    );
}

// Hide skills dashboard & tab contents until scrolled into view inside each panel
const tabContentSelector = [
    ".skills-dashboard",
    ".embed-shadow-container",
    ".player-control-dashboard",
    ".track-title",
    ".showreel-item"
].join(", ");

document.querySelectorAll(`.tab-panel ${tabContentSelector}`).forEach((el) => {
    gsap.set(el, { opacity: 0, y: 32 });

    gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.65,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
            trigger: el,
            start: "top 85%",
            once: true
        }
    });
});

// Run intro text animation on initially visible panel
animateTabIntroText(document.querySelector(".tab-panel:not(.hidden)"));

// Replay intro text & refresh ScrollTrigger positions when switching tabs
document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        const panel = document.getElementById(btn.dataset.tab);
        requestAnimationFrame(() => {
            animateTabIntroText(panel);
            ScrollTrigger.refresh();
        });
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
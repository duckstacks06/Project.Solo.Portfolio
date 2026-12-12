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

// YouTube ids of the videos in my AMV showreel (from my music channel).
const amvVideos = [
    "Bd4PeHCs2vA",
    "A-GrzJYYhMw",
    "XEfB543hHKo"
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
    loop(gsap.fromTo(wrapper,
        { x: -400 },
        {
            x: () => window.innerWidth + 400,
            duration,
            ease: "none",
            repeat: -1,
            delay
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
        playSfx("click");
    });
}

// ==========================================================
// BACKGROUND MUSIC & SOUND EFFECTS
// ==========================================================
// Really happy how my beat turned out
const bgm = new Audio("assets/Lo-Fees.mp3");
bgm.loop = true;
bgm.volume = 0.20;

const sfx = {
    click: new Audio("assets/pickUpItem.wav"),
    tab:   new Audio("assets/click.wav")
};
Object.values(sfx).forEach((sound) => {
    sound.volume = 0.35;
});

function playSfx(name) {
    const sound = sfx[name];
    if (!sound) return;
    sound.currentTime = 0; // rewind so rapid clicks still play
    sound.play().catch(() => {});
}

const musicToggleBtn = document.getElementById("music-toggle");
let musicStartedByUser = false;
let userMuted = false;

function updateMusicButton() {
    if (!musicToggleBtn) return;
    const isPlaying = !bgm.paused;
    musicToggleBtn.textContent = isPlaying ? "Music: On" : "Music: Off";
}

function tryStartBgm() {
    if (userMuted) return Promise.resolve(false);
    return bgm.play().then(() => {
        musicStartedByUser = true;
        updateMusicButton();
        return true;
    }).catch(() => {
        updateMusicButton();
        return false;
    });
}

// Attempt autoplay on load
tryStartBgm();

// If autoplay was blocked, start on the first interaction anywhere on the page
function unlockAudioOnFirstGesture() {
    if (!musicStartedByUser && !userMuted) {
        tryStartBgm();
    }
}
document.addEventListener("pointerdown", unlockAudioOnFirstGesture, { once: true });
document.addEventListener("keydown", unlockAudioOnFirstGesture, { once: true });

// Toggle play / pause on button click
if (musicToggleBtn) {
    musicToggleBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        playSfx("click");
        if (bgm.paused) {
            userMuted = false;
            tryStartBgm();
        } else {
            userMuted = true;
            bgm.pause();
            updateMusicButton();
        }
    });
}

// ==========================================================
// PLAYER ELEMENTS & AUTO-PAUSE BGM WHEN MEDIA PLAYS
// ==========================================================
const videoPlayer = document.getElementById("video-player");
const songPlayer = document.getElementById("song-player");
const amvPlayer = document.getElementById("amv-player");
if (amvPlayer) {
    amvPlayer.dataset.nearScreen = "false"; // the AMV player loads only when you scroll close to it
}
const trackTitle = document.getElementById("track-title");
let underwaterNear = false;
let bgmAutoPaused = false;

function pauseBgmForMedia() {
    if (!bgm.paused) {
        bgmAutoPaused = true;
        bgm.pause();
        updateMusicButton();
    }
}

function resumeBgmAfterMedia() {
    if (bgmAutoPaused && !userMuted) {
        bgmAutoPaused = false;
        tryStartBgm();
    }
}

// 1. SoundCloud Widget API hook
let scWidget = null;

function bindSoundCloudEvents(attempt = 0) {
    if (!songPlayer) return;
    const src = songPlayer.getAttribute("src");
    if (!src || src === "about:blank") return;

    if (!window.SC || !window.SC.Widget || !window.SC.Widget.Events) {
        if (attempt < 10) {
            setTimeout(() => bindSoundCloudEvents(attempt + 1), 200);
        }
        return;
    }

    const events = window.SC.Widget.Events;
    scWidget = window.SC.Widget(songPlayer);

    scWidget.unbind(events.PLAY);
    scWidget.unbind(events.PAUSE);
    scWidget.unbind(events.FINISH);

    scWidget.bind(events.PLAY, pauseBgmForMedia);
    scWidget.bind(events.PAUSE, resumeBgmAfterMedia);
    scWidget.bind(events.FINISH, resumeBgmAfterMedia);
}

if (songPlayer) {
    songPlayer.addEventListener("load", () => {
        setTimeout(() => bindSoundCloudEvents(0), 250);
    });
}

// 2. YouTube IFrame API hook (handles both #video-player and #amv-player)
const ytPlayers = {};

function initYouTubePlayers() {
    if (!window.YT || !window.YT.Player) return;

    ["video-player", "amv-player"].forEach((id) => {
        const iframe = document.getElementById(id);
        if (!iframe || ytPlayers[id]) return;
        const src = iframe.getAttribute("src");
        if (!src || src === "about:blank") return;

        ytPlayers[id] = new window.YT.Player(id, {
            events: {
                onStateChange: (event) => {
                    if (event.data === window.YT.PlayerState.PLAYING) {
                        pauseBgmForMedia();
                    } else if (
                        event.data === window.YT.PlayerState.PAUSED ||
                        event.data === window.YT.PlayerState.ENDED
                    ) {
                        resumeBgmAfterMedia();
                    }
                }
            }
        });
    });
}

window.onYouTubeIframeAPIReady = initYouTubePlayers;

[videoPlayer, amvPlayer].forEach((iframe) => {
    if (!iframe) return;
    iframe.addEventListener("load", initYouTubePlayers);
});

// ==========================================================
// UNDERWATER BUBBLES: soft rising particles with gentle sway
// ==========================================================
const bubbleLayer = document.querySelector(".bubble-layer");
const bubbleTweens = [];
let underwaterVisible = false;

function spawnBubbles(count = 22) {
    if (!bubbleLayer || typeof gsap === "undefined") return;

    for (let i = 0; i < count; i++) {
        const bubble = document.createElement("span");
        bubble.className = "bubble";

        const size = gsap.utils.random(6, 22);
        const startXPercent = gsap.utils.random(2, 98);
        const swayPx = gsap.utils.random(12, 34) * (Math.random() < 0.5 ? -1 : 1);
        const duration = gsap.utils.random(5, 11);
        const maxOpacity = gsap.utils.random(0.25, 0.65);

        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        bubble.style.left = `${startXPercent}%`;

        bubbleLayer.appendChild(bubble);

        const riseTween = gsap.fromTo(
            bubble,
            { y: 40, x: 0, opacity: 0 },
            {
                y: () => -(bubbleLayer.clientHeight + 60),
                x: swayPx,
                keyframes: [
                    { opacity: maxOpacity, duration: duration * 0.2, ease: "sine.out" },
                    { opacity: maxOpacity, duration: duration * 0.6, ease: "none" },
                    { opacity: 0, duration: duration * 0.2, ease: "sine.in" }
                ],
                duration,
                ease: "sine.inOut",
                repeat: -1,
                delay: -gsap.utils.random(0, duration)
            }
        );

        // Subtle horizontal wobble along the rise
        const swayTween = gsap.to(bubble, {
            x: `+=${swayPx}`,
            duration: gsap.utils.random(1.8, 3.2),
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1
        });

        bubbleTweens.push(riseTween, swayTween);
    }
}

function setBubblesActive(active) {
    underwaterVisible = active;
    bubbleTweens.forEach((tween) => (active ? tween.resume() : tween.pause()));
}

spawnBubbles(22);
setBubblesActive(false);

ScrollTrigger.create({
    trigger: ".underwater",
    start: "top bottom",
    end: "bottom top",
    onEnter: () => setBubblesActive(true),
    onEnterBack: () => setBubblesActive(true),
    onLeave: () => setBubblesActive(false),
    onLeaveBack: () => setBubblesActive(false)
});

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
        playSfx("click");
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
function syncPlayers() {
    [videoPlayer, songPlayer, amvPlayer].forEach((iframe) => {
        if (!iframe) return;
        const container = iframe.closest(".embed-shadow-container");
        const tabIsOpen = !iframe.closest(".tab-panel").classList.contains("hidden");
        const appeared = container ? (container.classList.contains("is-visible") || container.classList.contains("is-revealed")) : true;
        const shouldLoad = underwaterNear && tabIsOpen && appeared && iframe.dataset.nearScreen !== "false" && iframe.dataset.src;
        const wanted = shouldLoad ? iframe.dataset.src : "about:blank";

        if (iframe.getAttribute("src") !== wanted) {
            if (iframe.id && ytPlayers[iframe.id]) {
                delete ytPlayers[iframe.id];
            }
            if (iframe === songPlayer) {
                iframe.dataset.scBound = "false";
            }
            iframe.setAttribute("src", wanted);
        }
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
let activeVideoId = "";

const videoCarousel = setupCarousel(
    "youtube",
    () => videoPlaylists[currentCategory],
    (videoId) => {
        if (videoId === activeVideoId && videoPlayer && videoPlayer.dataset.src) return;
        activeVideoId = videoId;
        if (videoPlayer) {
            videoPlayer.dataset.src = `https://www.youtube.com/embed/${videoId}?enablejsapi=1`;
        }
        requestAnimationFrame(() => syncPlayers());
    }
);

document.querySelectorAll(".category-btn").forEach((button) => {
    button.addEventListener("click", () => {
        if (button.classList.contains("active")) return;

        document.querySelectorAll(".category-btn").forEach((b) => b.classList.remove("active"));
        button.classList.add("active");
        playSfx("tab");

        currentCategory = button.dataset.category;
        requestAnimationFrame(() => {
            videoCarousel.reset();
        });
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
    "song-showreel",
    () => tracks,
    (track) => {
        if (songPlayer) {
            songPlayer.dataset.src = soundcloudSrc(track.id);
        }
        if (trackTitle) {
            trackTitle.textContent = track.title;
        }
        syncPlayers();
    }
);

// ---------- AMV showreel (YouTube, in the Music tab) ----------
setupCarousel(
    "amv-showreel",
    () => amvVideos,
    (videoId) => {
        if (amvPlayer) {
            amvPlayer.dataset.src = `https://www.youtube.com/embed/${videoId}?enablejsapi=1`;
        }
        syncPlayers();
    }
);

// Load the AMV player only while its section is within half a screen of the view
const amvShowreelEl = document.getElementById("amv-showreel");
if (amvShowreelEl && amvPlayer) {
    new IntersectionObserver(([entry]) => {
        amvPlayer.dataset.nearScreen = entry.isIntersecting ? "true" : "false";
        syncPlayers();
    }, { rootMargin: "50% 0px" }).observe(amvShowreelEl);
}

// ==========================================================
// CODING TAB: project cards reveal as you scroll
// ==========================================================
let codingReady = false;

// Videos and sprite sheets are only loaded once their card appears,
// and are released again when you leave the Coding tab.
// (The function names still say "sprite" so the calls elsewhere keep working.)
function loadSprite(card) {
    if (!card.offsetParent) return; // the card is inside a hidden tab, so don't load anything yet

    const video = card.querySelector("video[data-src]");
    if (video && !video.getAttribute("src")) {
        video.setAttribute("src", video.dataset.src);
        video.play().catch(() => {}); // muted autoplay is allowed
    }

    const sprite = card.querySelector("[data-sprite]");
    if (sprite && !sprite.style.backgroundImage) {
        sprite.style.backgroundImage = `url(${sprite.dataset.sprite})`;
    }
}

function unloadSprites() {
    document.querySelectorAll(".sprite-player").forEach((sprite) => {
        sprite.style.backgroundImage = "";
    });

    document.querySelectorAll("video[data-src]").forEach((video) => {
        video.pause();
        video.removeAttribute("src");
        video.load(); // lets the browser free the video's memory
    });
}

function setupCodingTab() {
    if (codingReady) return;
    codingReady = true;

    const cards = gsap.utils.toArray(".showreel-item");

    // Pause each video / sprite while it is off screen
    const mediaWatcher = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const el = entry.target;
            if (el.tagName === "VIDEO") {
                if (!el.getAttribute("src")) return; // not loaded yet
                if (entry.isIntersecting) el.play().catch(() => {});
                else el.pause();
            } else {
                el.style.animationPlayState = entry.isIntersecting ? "running" : "paused";
            }
        });
    });
    document.querySelectorAll(".sprite-player, .video-graphic").forEach((el) => mediaWatcher.observe(el));

    // Reveal project cards as they enter view
    cards.forEach((card) => {
        ScrollTrigger.create({
            trigger: card,
            start: "top 82%",
            onEnter: () => {
                if (card.classList.contains("is-revealed")) return;
                card.classList.add("is-revealed");
                gsap.to(card, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", clearProps: "transform" });
                loadSprite(card);
            }
        });
    });
}

// ==========================================================
// SHARED TAB INTROS, SCROLL REVEALS, & TAB SWITCHING
// ==========================================================
const tabArrowBounce = gsap.to(".tab-intro-arrow", {
    y: 15,
    duration: 1,
    ease: "power1.inOut",
    yoyo: true,
    repeat: -1
});

function scrollToElement(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const y = rect.top + window.scrollY - 80;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
}

document.querySelectorAll(".tab-intro-arrow").forEach((arrow) => {
    arrow.addEventListener("click", () => {
        if (arrow.dataset.target) {
            scrollToElement(arrow.dataset.target);
            playSfx("click");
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

// Hide skills dashboard & tab contents on scroll (excluding .player-control-dashboard so controls stay visible)
const revealSelector = [
    ".skills-dashboard",
    ".embed-shadow-container",
    ".track-title",
    ".media-heading",
    ".showreel-item"
].join(", ");

const revealElements = Array.from(document.querySelectorAll(`.tab-panel ${revealSelector}`));
gsap.set(revealElements, { opacity: 0, y: 28 });

function revealTabItem(el) {
    if (el.dataset.revealed === "true") return;
    el.dataset.revealed = "true";
    el.classList.add("is-revealed");

    gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.65,
        ease: "power2.out",
        clearProps: "transform",
        onComplete: () => {
            el.classList.add("is-visible"); // the fade-in has finished
            syncPlayers();                  // players load only now
        }
    });

    loadSprite(el);
}

revealElements.forEach((el) => {
    ScrollTrigger.create({
        trigger: el,
        start: "top 75%",
        onEnter: () => revealTabItem(el)
    });
});

function resetPanelReveals(panel) {
    if (!panel) return;
    panel.querySelectorAll(revealSelector).forEach((el) => {
        el.dataset.revealed = "false";
        el.classList.remove("is-revealed");
        el.classList.remove("is-visible");
        gsap.set(el, { opacity: 0, y: 28 });
    });
}

function syncPanelReveals(panel) {
    if (!panel) return;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    panel.querySelectorAll(revealSelector).forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.75 && rect.bottom > 0) {
            revealTabItem(el);
        }
    });
}

// ==========================================================
// TABS: show one panel at a time
// ==========================================================
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (button.classList.contains("active")) {
            scrollToUnderwater();
            return;
        }

        tabButtons.forEach((b) => b.classList.toggle("active", b === button));
        tabPanels.forEach((p) => p.classList.toggle("hidden", p.id !== button.dataset.tab));

        underwaterNear = true;

        if (button.dataset.tab === "coding") {
            setupCodingTab();
        } else {
            unloadSprites();
        }

        const activePanel = document.getElementById(button.dataset.tab);
        resetPanelReveals(activePanel);
        syncPlayers(); // loads the open tab's players once they have appeared, empties the others
        playSfx("tab");
        scrollToUnderwater();

        setTimeout(() => {
            tabArrowBounce.restart();
            ScrollTrigger.refresh();
            animateTabIntroText(activePanel);
            syncPanelReveals(activePanel);
        }, 50);
    });
});

window.addEventListener("scroll", () => {
    syncPanelReveals(document.querySelector(".tab-panel:not(.hidden)"));
}, { passive: true });

// Initial intro animation on page load
animateTabIntroText(document.querySelector(".tab-panel:not(.hidden)"));

// ==========================================================
// CTA FOOTER: anti-scrape email reveal & copy
// ==========================================================
const emailActionBtn = document.getElementById("email-action-btn");
const emailOutput = document.getElementById("email-output");

let emailRevealed = false;

function getProtectedEmail() {
    const user = ["roa", "inquiries"].join(".");
    const domain = ["gmail", "com"].join(".");
    return `${user}@${domain}`;
}

if (emailActionBtn && emailOutput) {
    emailActionBtn.addEventListener("click", async () => {
        const address = getProtectedEmail();

        if (!emailRevealed) {
            emailRevealed = true;
            emailOutput.textContent = address;
            emailActionBtn.textContent = "Copy Email";
            if (typeof playSfx === "function") {
                playSfx("click");
            }
            return;
        }

        try {
            await navigator.clipboard.writeText(address);
            emailOutput.textContent = `${address} — copied!`;
            emailActionBtn.textContent = "Copied!";
        } catch {
            emailOutput.textContent = address;
            emailActionBtn.textContent = "Copy Email";
        }

        if (typeof playSfx === "function") {
            playSfx("click");
        }
    });
}

// ==========================================================
// MISC: scrollTo
// ==========================================================
function scrollToUnderwater() {
    document.querySelector(".underwater").scrollIntoView({
        behavior: "smooth"
    });
}
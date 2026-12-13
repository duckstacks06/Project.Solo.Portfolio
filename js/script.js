// ==========================================================
// 1. CONTENT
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
    { id: "2397261024", title: "Rosé" }
];

// YouTube ids of the videos in my AMV showreel (from my music channel)
const amvVideos = ["Bd4PeHCs2vA", "A-GrzJYYhMw", "XEfB543hHKo"];

// Handles that flip in the title
const names = ["duckstacks", "larpy fd", "occasionally online"];

// ==========================================================
// 2. SMALL HELPERS
// ==========================================================
window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    const msg = reason?.message || String(reason || "");
    const stack = reason?.stack || "";
    if (reason?.name === "AbortError" && (stack.includes("sndcdn.com") || msg.includes("signal is aborted"))) {
        event.preventDefault();
    }
});

const $  = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

// Loads an outside script (like the YouTube or SoundCloud API) only once, and only when asked
const scriptCache = {};
function loadScriptOnce(url) {
    scriptCache[url] ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = url;
        script.async = true;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
    return scriptCache[url];
}

function scrollToUnderwater() {
    $(".underwater").scrollIntoView({ behavior: "smooth" });
}

gsap.registerPlugin(ScrollTrigger);

// ==========================================================
// 3. SURFACE SCENE
// Every looping tween is saved with loop(), so they can all be
// paused while the underwater section covers the surface.
// ==========================================================
const surfaceTweens = [];
const loop = (tween) => { surfaceTweens.push(tween); return tween; };
let surfaceActive = true;

function setSurfaceActive(active) {
    surfaceActive = active;
    surfaceTweens.forEach((tween) => (active ? tween.resume() : tween.pause()));
}

// Sun rays spin
loop(gsap.to(".rays", { rotation: 360, duration: 25, ease: "none", repeat: -1 }));

// The scroll arrow on the surface bounces
loop(gsap.to(".surface .scroll-arrow", { y: 15, duration: 1, ease: "power1.inOut", yoyo: true, repeat: -1 }));

// The duck bobs
loop(gsap.to(".duck-graphic", { y: 15, rotation: 15, duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: -1 }));

// Clouds drift across the screen: [cloud, seconds per crossing, start offset]
[
    [".cloud-one",   25, -5],
    [".cloud-two",   40, -15],
    [".cloud-three", 50, -25],
    [".cloud-four",  30, -12],
    [".cloud-five",  40, -30]
].forEach(([cloud, duration, delay]) => {
    const wrapper = $(`${cloud} .cloud-drift-wrapper`);
    if (!wrapper) return;
    loop(gsap.fromTo(wrapper,
        { x: -400 },
        { x: () => window.innerWidth + 400, duration, ease: "none", repeat: -1, delay }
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

// Everything on the surface pops in once when the page opens
gsap.fromTo($$(".surface [data-reveal]"),
    { y: 50, opacity: 0 },
    {
        y: 0, opacity: 1,
        duration: 1.5,
        ease: "circ.out",
        scrollTrigger: {
            trigger: ".surface",
            start: "top 80%",
            end: "bottom 20%",
            toggleActions: "restart pause resume pause"
        }
    }
);

// The surface stays put while the underwater section slides over it...
ScrollTrigger.create({
    trigger: ".surface",
    start: "top top",
    end: "bottom top",
    pin: true,
    pinSpacing: false,
    anticipatePin: 1
});

// ...and once it is fully covered, nobody can see it, so it stops animating
ScrollTrigger.create({
    trigger: ".underwater",
    start: "top top",
    onEnter: () => setSurfaceActive(false),
    onLeaveBack: () => setSurfaceActive(true)
});

// The handle in the title flips every 3 seconds
const nameEl = $(".dynamic-name");
let nameIndex = 0;

setInterval(() => {
    if (!nameEl || !surfaceActive) return;
    nameIndex = (nameIndex + 1) % names.length;
    nameEl.textContent = names[nameIndex];
    gsap.fromTo(nameEl, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
}, 3000);

// Mouse parallax: every element with data-speed follows the cursor (bigger number = moves less).
// Mouse events can arrive hundreds of times a second, so the work is done at most once per frame.
const parallaxLayers = $$("[data-speed]").map((el) => ({ el, speed: parseFloat(el.dataset.speed) }));
let mouseX = 0;
let mouseY = 0;
let parallaxQueued = false;

function applyParallax() {
    parallaxQueued = false;
    if (!surfaceActive) return;

    const offsetX = innerWidth / 2 - mouseX;
    const offsetY = innerHeight / 2 - mouseY;

    parallaxLayers.forEach(({ el, speed }) => {
        gsap.to(el, {
            x: offsetX / speed,
            y: offsetY / speed,
            duration: 0.3,
            ease: "power1.out",
            overwrite: "auto"
        });
    });
}

document.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    if (!parallaxQueued && surfaceActive) {
        parallaxQueued = true;
        requestAnimationFrame(applyParallax);
    }
}, { passive: true });

// The arrow on the surface scrolls down to the underwater section
$(".surface .scroll-arrow")?.addEventListener("click", () => {
    scrollToUnderwater();
    playSfx("click");
});

// ==========================================================
// 4. BACKGROUND MUSIC + SOUND EFFECTS
// The background music pauses while a song or video is playing, and comes
// back when nothing is playing any more (unless the visitor turned it off).
// ==========================================================
const bgm = new Audio("assets/Lo-Fees.mp3");
bgm.loop = true;
bgm.volume = 0.2;

const sfx = {
    click: new Audio("assets/pickUpItem.wav"),
    tab:   new Audio("assets/click.wav")
};
Object.values(sfx).forEach((sound) => { sound.volume = 0.35; });

function playSfx(name) {
    const sound = sfx[name];
    if (!sound) return;
    sound.currentTime = 0; // rewind so rapid clicks still play
    sound.play().catch(() => {});
}

const musicToggleBtn = $("#music-toggle");
let userMuted = false;     // the visitor pressed "Music: Off" themselves
let pausedByMedia = false; // we paused the music because something else started playing
const playingMedia = new Set(); // which players are playing right now: "video", "amv", "song"

function updateMusicButton() {
    if (musicToggleBtn) musicToggleBtn.textContent = bgm.paused ? "Music: Off" : "Music: On";
}

function startBgm() {
    if (userMuted || playingMedia.size > 0) return Promise.resolve(false);
    return bgm.play()
        .then(() => { updateMusicButton(); return true; })
        .catch(() => { updateMusicButton(); return false; });
}

// A player started playing: pause the music
function mediaStarted(key) {
    playingMedia.add(key);
    if (!bgm.paused) {
        pausedByMedia = true;
        bgm.pause();
        updateMusicButton();
    }
}

// A player stopped (paused, finished, or was unloaded): bring the music back if nothing else is playing
function mediaStopped(key) {
    if (!playingMedia.delete(key)) return; // it wasn't playing
    if (playingMedia.size === 0 && pausedByMedia && !userMuted) {
        pausedByMedia = false;
        startBgm();
    }
}

// Browsers block autoplay, so if it didn't start, start it on the first click or key press
function unlockAudio(event) {
    if (event.target.closest?.("#music-toggle")) return; // that button does its own thing
    document.removeEventListener("pointerdown", unlockAudio);
    document.removeEventListener("keydown", unlockAudio);
    if (bgm.paused) startBgm();
}

startBgm();
document.addEventListener("pointerdown", unlockAudio);
document.addEventListener("keydown", unlockAudio);

musicToggleBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    playSfx("click");
    pausedByMedia = false; // the visitor is in charge now

    if (bgm.paused) {
        userMuted = false;
        bgm.play().then(updateMusicButton).catch(updateMusicButton);
    } else {
        userMuted = true;
        bgm.pause();
        updateMusicButton();
    }
});

// ==========================================================
// 5. PLAYERS (YouTube, AMV, SoundCloud)
// An embedded player is heavy, so an iframe only gets its real address while
// its tab is open, its box has appeared, and the section is close.
// Otherwise it points at "about:blank" (an empty page).
// ==========================================================
const players = {
    video: { frame: $("#video-player"), url: "", near: true },
    amv:   { frame: $("#amv-player"),   url: "", near: false }, // near: set by the observer below
    song:  { frame: $("#song-player"),  url: "", near: true }
};

Object.entries(players).forEach(([key, player]) => {
    player.key = key;
    player.panel = player.frame.closest(".tab-panel");
    player.box = player.frame.closest(".embed-shadow-container");
    player.current = ""; // what the iframe points at right now
    player.yt = null;    // YouTube's player object, once it exists
});

let underwaterNear = false;
let songFrameCount = 0;
let ytApiRequested = false;

function syncPlayers() {
    Object.values(players).forEach((player) => {
        const tabIsOpen = !player.panel.classList.contains("hidden");
        const appeared = player.box.classList.contains("is-revealed");
        const shouldLoad = underwaterNear && tabIsOpen && appeared && player.near && player.url;
        const wanted = shouldLoad ? player.url : "about:blank";

        if (player.key !== "song" && shouldLoad) {
            ensureYouTubeApi();
        }
        if (player.current === wanted) return;
        const wasLoaded = Boolean(player.current && player.current !== "about:blank");
        player.current = wanted;
        if (wasLoaded) {
            mediaStopped(player.key);
        }
        setFrameSrc(player, wanted);
    });
}

function setFrameSrc(player, src) {
    if (player.key === "song") {
        const fresh = player.frame.cloneNode(false);
        fresh.id = `song-player-${++songFrameCount}`;
        fresh.addEventListener("load", () => {
            const currentAttr = fresh.getAttribute("src") || "";
            if (currentAttr && currentAttr !== "about:blank" && fresh.isConnected) {
                setTimeout(() => bindSoundCloud(fresh), 250);
            }
        });
        fresh.setAttribute("src", src);
        player.frame.replaceWith(fresh);
        player.frame = fresh;
    } else {
        player.yt = null;
        player.frame.setAttribute("src", src);
    }
}

// ---------- SoundCloud: tell the music when a song plays or stops ----------
function bindSoundCloud(frame) {
    if (frame !== players.song.frame) return;                    // an old iframe, ignore it
    if (frame.getAttribute("src") === "about:blank") return;
    if (!window.SC?.Widget) return;                              // API not loaded yet (it binds again once it is)

    const widget = SC.Widget(frame);
    const { PLAY, PAUSE, FINISH } = SC.Widget.Events;
    widget.bind(PLAY,   () => mediaStarted("song"));
    widget.bind(PAUSE,  () => mediaStopped("song"));
    widget.bind(FINISH, () => mediaStopped("song"));
}

// ---------- YouTube: same idea for the video and AMV players ----------
function ensureYouTubeApi() {
    if (ytApiRequested) return;
    ytApiRequested = true;
    window.onYouTubeIframeAPIReady = () => {
        [players.video, players.amv].forEach(bindYouTube);
    };
    loadScriptOnce("https://www.youtube.com/iframe_api").catch(() => {});
}

function bindYouTube(player) {
    if (!window.YT?.Player || player.yt) return;
    const currentAttr = player.frame.getAttribute("src") || "";
    if (!currentAttr || currentAttr === "about:blank" || !player.frame.isConnected) return;
    if (player.current !== currentAttr) return;

    player.yt = new YT.Player(player.frame, {
        events: {
            onStateChange: ({ data }) => {
                if (!player.frame.isConnected || player.frame.getAttribute("src") === "about:blank") return;
                if (data === YT.PlayerState.PLAYING) mediaStarted(player.key);
                else if (data === YT.PlayerState.PAUSED || data === YT.PlayerState.ENDED) mediaStopped(player.key);
            }
        }
    });
}

[players.video, players.amv].forEach((player) => {
    player.frame.addEventListener("load", () => bindYouTube(player));
});

// The YouTube and SoundCloud scripts are only downloaded once the visitor gets near the players
function markUnderwaterNear() {
    if (underwaterNear) return;
    underwaterNear = true;

    window.onYouTubeIframeAPIReady = () => [players.video, players.amv].forEach(bindYouTube);
    loadScriptOnce("https://www.youtube.com/iframe_api").catch(() => {});
    loadScriptOnce("https://w.soundcloud.com/player/api.js")
        .then(() => bindSoundCloud(players.song.frame))
        .catch(() => {});

    syncPlayers();
}

ScrollTrigger.create({
    trigger: ".underwater",
    start: "top 60%",
    once: true,
    onEnter: markUnderwaterNear
});

// The AMV player is lower down, so it waits until it is within half a screen of the view
new IntersectionObserver(([entry]) => {
    players.amv.near = entry.isIntersecting;
    syncPlayers();
}, { rootMargin: "50% 0px" }).observe($("#amv-showreel"));

function setPlayerUrl(key, url) {
    if (players[key].url === url) return;
    players[key].url = url;
    syncPlayers();
}

// ==========================================================
// 6. CAROUSELS: one reusable function for every player
// containerId -> the element holding that carousel's arrows and counter
// getItems    -> returns the current list of things to cycle through
// showItem    -> what to do with the current item
// ==========================================================
function setupCarousel(containerId, getItems, showItem) {
    const box = document.getElementById(containerId);
    const prevBtn = $(".prev-btn", box);
    const nextBtn = $(".next-btn", box);
    const currentText = $(".index-current", box);
    const totalText = $(".index-total", box);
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

    return { reset() { index = 0; render(); } };
}

// ---------- YouTube ----------
let currentCategory = "gaming";

const videoCarousel = setupCarousel(
    "youtube",
    () => videoPlaylists[currentCategory],
    (videoId) => setPlayerUrl("video", `https://www.youtube.com/embed/${videoId}?enablejsapi=1`)
);

$$(".category-btn").forEach((button) => {
    button.addEventListener("click", () => {
        if (button.classList.contains("active")) return;

        $$(".category-btn").forEach((b) => b.classList.remove("active"));
        button.classList.add("active");
        playSfx("tab");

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
    "song-showreel",
    () => tracks,
    (track) => {
        $("#track-title").textContent = track.title;
        setPlayerUrl("song", soundcloudSrc(track.id));
    }
);

// ---------- AMV showreel (YouTube, in the Music tab) ----------
setupCarousel(
    "amv-showreel",
    () => amvVideos,
    (videoId) => setPlayerUrl("amv", `https://www.youtube.com/embed/${videoId}?enablejsapi=1`)
);

// ==========================================================
// 7. CODING TAB VIDEOS
// A video only downloads once its card has appeared, plays only while it is
// on screen, and is released when you leave the Coding tab.
// ==========================================================
function loadCardVideo(card) {
    if (!card.offsetParent) return; // inside a hidden tab, don't load anything yet

    const video = $("video[data-src]", card);
    if (video && !video.getAttribute("src")) {
        video.setAttribute("src", video.dataset.src);
        video.play().catch(() => {}); // muted autoplay is allowed
    }
}

function unloadVideos() {
    $$("video[data-src]").forEach((video) => {
        video.pause();
        video.removeAttribute("src");
        video.load(); // lets the browser free the video's memory
    });
}

const videoWatcher = new IntersectionObserver((entries) => {
    entries.forEach(({ target: video, isIntersecting }) => {
        if (!video.getAttribute("src")) return; // not loaded yet
        if (isIntersecting) video.play().catch(() => {});
        else video.pause();
    });
});
$$(".video-graphic").forEach((video) => videoWatcher.observe(video));

// ==========================================================
// 8. TAB CONTENT REVEALS
// Items fade in the first time they scroll into view, and again whenever
// their tab is opened. An IntersectionObserver does the watching: it ignores
// anything in a hidden tab, so there is no scroll listener and no measuring.
// ==========================================================
// (the player controls are left out so they stay visible)
const revealSelector = [".skills-dashboard", ".embed-shadow-container", ".track-title", ".showreel-item"].join(", ");

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        revealTabItem(entry.target);
    });
}, { rootMargin: "0px 0px -25% 0px" }); // counts as "in view" once it is in the top 75% of the screen

function watchForReveal(el) {
    revealObserver.unobserve(el); // forget it first so it gets checked again from scratch
    revealObserver.observe(el);
}

function revealTabItem(el) {
    el.classList.add("is-revealed");
    gsap.to(el, { opacity: 1, y: 0, duration: 0.65, ease: "power2.out", clearProps: "transform" });
    loadCardVideo(el);
    syncPlayers(); // a player loads once its box has appeared
}

function resetPanelReveals(panel) {
    $$(revealSelector, panel).forEach((el) => {
        el.classList.remove("is-revealed");
        gsap.killTweensOf(el);
        gsap.set(el, { opacity: 0, y: 28 });
        watchForReveal(el);
    });
}

$$(`.tab-panel ${revealSelector}`).forEach((el) => {
    gsap.set(el, { opacity: 0, y: 28 });
    watchForReveal(el);
});

// The intro text of a tab fades in one line at a time
function animateTabIntroText(panel) {
    const lines = $$(".tab-intro > :not(.tab-intro-arrow)", panel);
    if (!lines.length) return;

    gsap.fromTo(lines,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out", clearProps: "transform" }
    );
}

// ==========================================================
// 9. TABS
// ==========================================================
const tabButtons = $$(".tab-btn");
const tabPanels = $$(".tab-panel");

const tabArrowBounce = gsap.to(".tab-intro-arrow", {
    y: 15, duration: 1, ease: "power1.inOut", yoyo: true, repeat: -1
});

$$(".tab-intro-arrow").forEach((arrow) => {
    arrow.addEventListener("click", () => {
        const target = $(arrow.dataset.target);
        if (!target) return;
        window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + scrollY - 80), behavior: "smooth" });
        playSfx("click");
    });
});

tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
        // Clicking the tab that is already open: just scroll to it
        if (button.classList.contains("active")) {
            scrollToUnderwater();
            return;
        }

        const tab = button.dataset.tab;
        tabButtons.forEach((b) => b.classList.toggle("active", b === button));
        tabPanels.forEach((p) => p.classList.toggle("hidden", p.id !== tab));

        markUnderwaterNear();
        if (tab !== "coding") unloadVideos();

        const panel = document.getElementById(tab);
        resetPanelReveals(panel);
        syncPlayers(); // loads the open tab's players once they have appeared, empties the others

        playSfx("tab");
        scrollToUnderwater();
        tabArrowBounce.restart();
        animateTabIntroText(panel);
        requestAnimationFrame(() => ScrollTrigger.refresh()); // the page height just changed
    });
});

animateTabIntroText($(".tab-panel:not(.hidden)"));

// ==========================================================
// 10. UNDERWATER BUBBLES
// Soft rising bubbles. They only animate while the underwater section is on screen.
// ==========================================================
const bubbleLayer = $(".bubble-layer");
const bubbleTweens = [];

function spawnBubbles(count) {
    if (!bubbleLayer) return;

    for (let i = 0; i < count; i++) {
        const bubble = document.createElement("span");
        bubble.className = "bubble";

        const size = gsap.utils.random(6, 22);
        const swayPx = gsap.utils.random(12, 34) * (Math.random() < 0.5 ? -1 : 1);
        const duration = gsap.utils.random(5, 11);
        const maxOpacity = gsap.utils.random(0.25, 0.65);

        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        bubble.style.left = `${gsap.utils.random(2, 98)}%`;
        bubbleLayer.appendChild(bubble);

        // Rises and fades in and out
        bubbleTweens.push(gsap.fromTo(bubble,
            { y: 40, opacity: 0 },
            {
                y: () => -(bubbleLayer.clientHeight + 60),
                keyframes: [
                    { opacity: maxOpacity, duration: duration * 0.2, ease: "sine.out" },
                    { opacity: maxOpacity, duration: duration * 0.6, ease: "none" },
                    { opacity: 0,          duration: duration * 0.2, ease: "sine.in" }
                ],
                duration,
                ease: "sine.inOut",
                repeat: -1,
                delay: -gsap.utils.random(0, duration)
            }
        ));

        // Gentle side-to-side sway
        bubbleTweens.push(gsap.to(bubble, {
            x: swayPx,
            duration: gsap.utils.random(1.8, 3.2),
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1
        }));
    }
}

function setUnderwaterActive(active) {
    bubbleTweens.forEach((tween) => (active ? tween.resume() : tween.pause()));
    if (active) tabArrowBounce.resume();
    else tabArrowBounce.pause();
}

spawnBubbles(22);
setUnderwaterActive(false);

ScrollTrigger.create({
    trigger: ".underwater",
    start: "top bottom",
    end: "bottom top",
    onEnter: () => setUnderwaterActive(true),
    onEnterBack: () => setUnderwaterActive(true),
    onLeave: () => setUnderwaterActive(false),
    onLeaveBack: () => setUnderwaterActive(false)
});

// ==========================================================
// 11. CONTACT FOOTER: the email is built in pieces so scrapers can't read it
// ==========================================================
const emailButton = $("#email-action-btn");
const emailOutput = $("#email-output");
let emailRevealed = false;

const getEmail = () => `${["roa", "inquiries"].join(".")}@${["gmail", "com"].join(".")}`;

emailButton?.addEventListener("click", async () => {
    const address = getEmail();
    playSfx("click");

    if (!emailRevealed) {
        emailRevealed = true;
        emailOutput.textContent = address;
        emailButton.textContent = "Copy Email";
        return;
    }

    try {
        await navigator.clipboard.writeText(address);
        emailOutput.textContent = `${address} — copied!`;
        emailButton.textContent = "Copied!";
    } catch {
        emailOutput.textContent = address;
        emailButton.textContent = "Copy Email";
    }
});
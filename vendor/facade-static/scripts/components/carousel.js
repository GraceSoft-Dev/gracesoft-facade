/**
 * Carousel — WAI-ARIA carousel pattern (with slide picker + optional auto-rotation).
 *
 * <section data-component="carousel" aria-roledescription="carousel" aria-label="Featured"
 *          data-autoplay="false" data-interval="5000" data-loop="true" data-hide-mode="hidden">
 *   <div data-carousel-controls>
 *     <button type="button" data-carousel-play hidden>Stop slide rotation</button>
 *     <button type="button" data-carousel-prev>Previous slide</button>
 *     <button type="button" data-carousel-next>Next slide</button>
 *   </div>
 *   <div data-carousel-track>
 *     <div data-carousel-slide>…</div>
 *     …
 *   </div>
 *   <div data-carousel-dots></div>        ← optional; dot buttons are generated
 * </section>
 *
 * Options:
 *   data-autoplay   rotate automatically (disabled under prefers-reduced-motion)
 *   data-interval   ms between slides
 *   data-loop       wrap from last to first
 *   data-hide-mode  "hidden" (default) removes inactive slides from layout;
 *                   "inert" keeps them rendered (for CSS transitions / scroll-snap)
 *                   and makes them non-interactive.
 *
 * Auto-rotation pauses on hover and focus, and stops for good once the user
 * presses a control (WCAG 2.2.2). Swipe left/right on touch.
 * State hooks: [data-active] on the current slide, [data-playing] on the root.
 * Events: facade:slide-change { index, slide }
 */
import { ensureId, readOptions, emit, prefersReducedMotion } from "../core/utils.js";

const DEFAULTS = { autoplay: false, interval: 5000, loop: true, hideMode: "hidden" };

export class Carousel {
    constructor(root) {
        this.root = root;
        this.options = readOptions(root, DEFAULTS);
        this.track = root.querySelector("[data-carousel-track]");
        this.slides = [...this.track.querySelectorAll(":scope > [data-carousel-slide]")];
        this.prevBtn = root.querySelector("[data-carousel-prev]");
        this.nextBtn = root.querySelector("[data-carousel-next]");
        this.playBtn = root.querySelector("[data-carousel-play]");
        this.dotsWrap = root.querySelector("[data-carousel-dots]");
        this.index = 0;
        this.playing = false;
        this.pausedByUser = false;

        root.setAttribute("aria-roledescription", root.getAttribute("aria-roledescription") ?? "carousel");
        ensureId(this.track, "carousel-track");
        [this.prevBtn, this.nextBtn].forEach((b) => b?.setAttribute("aria-controls", this.track.id));

        this.slides.forEach((slide, i) => {
            slide.setAttribute("role", "group");
            slide.setAttribute("aria-roledescription", "slide");
            if (!slide.hasAttribute("aria-label") && !slide.hasAttribute("aria-labelledby")) {
                slide.setAttribute("aria-label", `${i + 1} of ${this.slides.length}`);
            }
        });

        this.buildDots();
        this.bind();

        const start = this.slides.findIndex((s) => s.hasAttribute("data-active"));
        this.goTo(Math.max(0, start), { silent: true });

        if (this.options.autoplay && !prefersReducedMotion() && this.slides.length > 1) {
            if (this.playBtn) this.playBtn.hidden = false;
            this.play();
        } else if (this.playBtn) {
            this.playBtn.hidden = !this.options.autoplay;
            this.updatePlayButton();
        }
    }

    buildDots() {
        if (!this.dotsWrap) return;
        this.dotsWrap.setAttribute("role", "group");
        if (!this.dotsWrap.hasAttribute("aria-label")) this.dotsWrap.setAttribute("aria-label", "Choose slide to display");
        this.dots = this.slides.map((slide, i) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.dataset.carouselDot = String(i);
            dot.setAttribute("aria-controls", ensureId(slide, "carousel-slide"));
            dot.setAttribute("aria-label", slide.dataset.dotLabel ?? `Slide ${i + 1}`);
            this.dotsWrap.append(dot);
            return dot;
        });
    }

    bind() {
        this.prevBtn?.addEventListener("click", () => this.userAction(() => this.prev()));
        this.nextBtn?.addEventListener("click", () => this.userAction(() => this.next()));
        this.dotsWrap?.addEventListener("click", (e) => {
            const dot = e.target.closest("[data-carousel-dot]");
            if (dot) this.userAction(() => this.goTo(Number(dot.dataset.carouselDot)));
        });
        this.playBtn?.addEventListener("click", () => {
            this.pausedByUser = this.playing;
            this.playing ? this.pause() : this.play();
        });

        // Pause while the user is hovering or focused inside.
        const hold = () => this.playing && this.stopTimer();
        const release = () => this.playing && !this.root.matches(":hover, :focus-within") && this.startTimer();
        this.root.addEventListener("pointerenter", hold);
        this.root.addEventListener("pointerleave", release);
        this.root.addEventListener("focusin", (e) => {
            // Focus on the play button itself shouldn't pause (APG).
            if (e.target !== this.playBtn) hold();
        });
        this.root.addEventListener("focusout", (e) => {
            if (!this.root.contains(e.relatedTarget)) release();
        });

        // Swipe
        let startX = null;
        this.track.addEventListener("pointerdown", (e) => (startX = e.pointerType === "mouse" ? null : e.clientX));
        this.track.addEventListener("pointerup", (e) => {
            if (startX === null) return;
            const dx = e.clientX - startX;
            startX = null;
            if (Math.abs(dx) > 40) this.userAction(() => (dx < 0 ? this.next() : this.prev()));
        });
    }

    /** Any direct control use stops auto-rotation permanently. */
    userAction(fn) {
        if (this.playing) {
            this.pausedByUser = true;
            this.pause();
        }
        fn();
    }

    goTo(index, { silent = false } = {}) {
        const count = this.slides.length;
        index = this.options.loop ? (index + count) % count : Math.max(0, Math.min(count - 1, index));
        this.index = index;

        this.slides.forEach((slide, i) => {
            const active = i === index;
            active ? (slide.dataset.active = "") : delete slide.dataset.active;
            if (this.options.hideMode === "inert") {
                slide.inert = !active;
                slide.setAttribute("aria-hidden", String(!active));
            } else {
                slide.hidden = !active;
            }
        });
        this.dots?.forEach((dot, i) => {
            dot.setAttribute("aria-disabled", String(i === index));
            i === index ? dot.setAttribute("aria-current", "true") : dot.removeAttribute("aria-current");
        });
        if (!this.options.loop) {
            this.prevBtn?.setAttribute("aria-disabled", String(index === 0));
            this.nextBtn?.setAttribute("aria-disabled", String(index === count - 1));
        }
        if (!silent) emit(this.root, "slide-change", { index, slide: this.slides[index] });
    }

    next() {
        if (this.nextBtn?.getAttribute("aria-disabled") === "true") return;
        this.goTo(this.index + 1);
    }

    prev() {
        if (this.prevBtn?.getAttribute("aria-disabled") === "true") return;
        this.goTo(this.index - 1);
    }

    play() {
        this.playing = true;
        this.root.dataset.playing = "";
        this.track.setAttribute("aria-live", "off"); // don't announce automatic changes
        this.updatePlayButton();
        if (!this.root.matches(":hover, :focus-within")) this.startTimer();
    }

    pause() {
        this.playing = false;
        delete this.root.dataset.playing;
        this.track.setAttribute("aria-live", "polite");
        this.stopTimer();
        this.updatePlayButton();
    }

    startTimer() {
        this.stopTimer();
        this.timer = setInterval(() => this.goTo(this.index + 1), this.options.interval);
    }

    stopTimer() {
        clearInterval(this.timer);
    }

    updatePlayButton() {
        if (!this.playBtn) return;
        this.playBtn.textContent = this.playing ? "Stop slide rotation" : "Start slide rotation";
    }
}

export default (el) => new Carousel(el);

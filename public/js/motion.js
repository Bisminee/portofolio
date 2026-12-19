(() => {
    const root = document.documentElement;
    const engine = window.anime;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 900px)");

    if (!engine || reduced.matches || !("IntersectionObserver" in window)) return;

    const { animate, createTimeline, cubicBezier, stagger } = engine;
    const easeInk = cubicBezier(0.22, 0.61, 0.36, 1);
    const timing = (value) => Math.round(value * (compact.matches ? 0.8 : 1));
    const reducedNow = () => reduced.matches;
    const motionProps = [
        "opacity",
        "transform",
        "translate",
        "rotate",
        "scale",
        "clip-path",
        "transform-origin",
        "transition",
        "will-change",
    ];
    const clearInline = (targets) => {
        const list = Array.isArray(targets) ? targets : [targets];
        list.forEach((element) => {
            if (!element?.style) return;
            motionProps.forEach((property) => element.style.removeProperty(property));
        });
    };

    try {
        root.classList.add("motion-ready");

        // Hero dossier assembly. The name and signature remain untouched.
        const heroPlate = document.querySelector('[data-reveal="hero-plate"]');
        if (heroPlate) {
            const frame = heroPlate.querySelector(".plate-frame");
            const stamp = heroPlate.querySelector(".plate-stamp");
            heroPlate.style.transition = "none";
            const heroTimeline = createTimeline({
                defaults: { ease: easeInk },
                onComplete: () => {
                    heroPlate.classList.add("is-revealed");
                    clearInline([heroPlate, frame, stamp]);
                },
            });
            heroTimeline.add(
                heroPlate,
                {
                    opacity: [0, 1],
                    y: [compact.matches ? 10 : 18, 0],
                    rotate: [compact.matches ? "-1.4deg" : "-1.8deg", "-0.7deg"],
                    duration: timing(560),
                },
                0,
            );
            if (frame) {
                heroTimeline.add(frame, { y: [10, 0], duration: timing(500) }, 60);
            }
            if (stamp) {
                heroTimeline.add(
                    stamp,
                    { opacity: [0, 1], scale: [0.92, 1], duration: timing(340) },
                    220,
                );
            }
        }

        // Field tags enter after the name, then stay hoverable through CSS.
        const heroTags = document.querySelector("[data-hero-tags]");
        if (heroTags) {
            const tags = [...heroTags.querySelectorAll("li")];
            const tagTimeline = createTimeline({
                defaults: { ease: easeInk },
                onComplete: () => {
                    heroTags.classList.add("is-revealed");
                    clearInline(tags);
                },
            });
            tagTimeline.add(
                tags,
                {
                    opacity: [0, 1],
                    y: [8, 0],
                    scale: [0.96, 1],
                    duration: timing(300),
                    delay: stagger(timing(55)),
                },
                timing(120),
            );
        }

        // Section index reveal, triggered once per heading.
        const heads = [...document.querySelectorAll(".section-head")];
        const headParts = (head) =>
            [
                head.querySelector(".section-number"),
                head.querySelector(".section-rule"),
                head.querySelector(".section-title"),
                head.querySelector(".section-lead"),
            ].filter(Boolean);

        const revealHead = (head) => {
            if (head.dataset.motionDone === "true" || reducedNow()) return;
            head.dataset.motionDone = "true";

            const number = head.querySelector(".section-number");
            const rule = head.querySelector(".section-rule");
            const title = head.querySelector(".section-title");
            const lead = head.querySelector(".section-lead");
            const parts = headParts(head);

            const timeline = createTimeline({
                defaults: { ease: easeInk },
                onComplete: () => {
                    head.classList.add("is-revealed");
                    clearInline(parts);
                },
            });
            if (number) {
                timeline.add(number, { opacity: [0, 1], scale: [0.92, 1], duration: timing(240) }, 0);
            }
            if (rule) {
                timeline.add(
                    rule,
                    {
                        opacity: [0, 1],
                        scaleX: [0, 1],
                        transformOrigin: "left center",
                        duration: timing(360),
                    },
                    40,
                );
            }
            if (title) {
                timeline.add(
                    title,
                    {
                        opacity: [0, 1],
                        y: [12, 0],
                        clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"],
                        duration: timing(460),
                    },
                    80,
                );
            }
            if (lead) {
                timeline.add(lead, { opacity: [0, 1], y: [8, 0], duration: timing(340) }, 180);
            }
        };

        const headObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    revealHead(entry.target);
                    headObserver.unobserve(entry.target);
                });
            },
            { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
        );

        window.requestAnimationFrame(() => {
            heads.forEach((head) => {
                if (head.getBoundingClientRect().top < window.innerHeight * 0.92) {
                    revealHead(head);
                } else {
                    headObserver.observe(head);
                }
            });
        });

        // File and activity details open like a folder.
        const detailRuns = new WeakMap();
        const animateDetails = (details, bodySelector) => {
            const body = details.querySelector(bodySelector);
            if (!body) return;

            const galleryImages = [...body.querySelectorAll(".case-gallery img, .activity-gallery img")];
            const blocks = [...body.children];
            const targets = [...blocks, ...galleryImages];
            const previous = detailRuns.get(details);

            if (previous) {
                previous.cancel();
                detailRuns.delete(details);
            }

            if (!details.open || reducedNow()) {
                clearInline(targets);
                return;
            }

            const timeline = createTimeline({
                defaults: { ease: easeInk },
                onComplete: () => {
                    clearInline(targets);
                    detailRuns.delete(details);
                },
            });

            if (blocks.length) {
                timeline.add(
                    blocks,
                    {
                        opacity: [0, 1],
                        y: [compact.matches ? 5 : 8, 0],
                        duration: timing(260),
                        delay: stagger(timing(40)),
                    },
                    0,
                );
            }
            if (galleryImages.length) {
                timeline.add(
                    galleryImages,
                    {
                        opacity: [0, 1],
                        scale: [0.985, 1],
                        duration: timing(260),
                        delay: stagger(timing(40)),
                    },
                    100,
                );
            }

            detailRuns.set(details, timeline);
        };

        document.querySelectorAll("[data-case-details]").forEach((details) => {
            details.addEventListener("toggle", () => animateDetails(details, ".case-body"));
        });
        document.querySelectorAll(".activity-details").forEach((details) => {
            details.addEventListener("toggle", () => animateDetails(details, ".activity-body"));
        });

        // Opened-file counter and completion stamp.
        const progressRoot = document.querySelector("[data-case-progress]");
        const progressCount = progressRoot?.querySelector("[data-case-opened]");
        const progressComplete = progressRoot?.querySelector(".case-progress-complete");
        let lastProgress = progressCount
            ? Number.parseInt(progressCount.textContent || "0", 10) || 0
            : 0;
        let countAnimation = null;
        let completionAnimation = null;

        document.addEventListener("portfolio:progress", (event) => {
            if (!progressRoot || !progressCount) return;

            const { count, complete } = event.detail;
            const from = lastProgress;
            lastProgress = count;

            if (reducedNow()) {
                progressCount.textContent = String(count);
                return;
            }

            if (count !== from) {
                if (countAnimation) countAnimation.cancel();
                const counter = { value: from };
                countAnimation = animate(counter, {
                    value: count,
                    duration: timing(220),
                    ease: easeInk,
                    onUpdate: () => {
                        progressCount.textContent = String(Math.round(counter.value));
                    },
                    onComplete: () => {
                        progressCount.textContent = String(count);
                        countAnimation = null;
                    },
                });
            }

            if (progressComplete) {
                if (complete && count > from) {
                    if (completionAnimation) completionAnimation.cancel();
                    completionAnimation = createTimeline({
                        defaults: { ease: easeInk },
                        onComplete: () => {
                            clearInline(progressComplete);
                            completionAnimation = null;
                        },
                    });
                    completionAnimation.add(
                        progressComplete,
                        {
                            opacity: [0, 1],
                            y: [5, 0],
                            scale: [0.97, 1],
                            transformOrigin: "left center",
                            duration: timing(380),
                        },
                        0,
                    );
                } else if (!complete && completionAnimation) {
                    completionAnimation.cancel();
                    clearInline([progressComplete]);
                    completionAnimation = null;
                }
            }
        });

        // Mobile menu items follow the panel like index tabs.
        const nav = document.querySelector("[data-nav]");
        const menuItems = nav ? [...nav.querySelectorAll(".nav-list > li")] : [];
        let menuTimeline = null;

        document.addEventListener("portfolio:menu", (event) => {
            if (!nav || !menuItems.length) return;

            if (menuTimeline) {
                menuTimeline.cancel();
                menuTimeline = null;
                clearInline(menuItems);
            }

            if (!event.detail.open || !event.detail.mobile || reducedNow()) {
                clearInline(menuItems);
                return;
            }

            menuTimeline = createTimeline({
                defaults: { ease: easeInk },
                onComplete: () => {
                    clearInline(menuItems);
                    menuTimeline = null;
                },
            });
            menuTimeline.add(
                menuItems,
                {
                    opacity: [0, 1],
                    y: [-6, 0],
                    duration: timing(230),
                    delay: stagger(timing(28)),
                },
                30,
            );
        });
    } catch (error) {
        root.classList.remove("motion-ready");
        clearInline([
            ...document.querySelectorAll(
                '[data-reveal="hero-plate"], .section-head .section-number, .section-head .section-rule, .section-head .section-title, .section-head .section-lead',
            ),
        ]);
        if (window.console?.warn) {
            console.warn("Motion pass disabled after initialization error.", error);
        }
    }
})();

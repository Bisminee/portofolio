@php
    $profile = config('site.profile');
@endphp

<section class="hero" id="top" data-enter aria-labelledby="hero-title">
    <div class="hero-halftone" aria-hidden="true"></div>

    <div class="shell hero-grid">
        <div class="hero-copy">
            <div class="hero-meta">
                <span class="meta-rule" aria-hidden="true"></span>
                <span data-i18n="hero.case">Portfolio / 2026</span>
                <span class="meta-dot" aria-hidden="true">◆</span>
                <span data-i18n="hero.location">{{ $profile['location'] }}</span>
                <span class="meta-dot" aria-hidden="true">◆</span>
                <span data-i18n="hero.year">Mobile &amp; web</span>
            </div>

            <h1 class="hero-title" id="hero-title">
                <span class="hero-line"><span class="hero-line__text">Bisma</span></span>
                <span class="hero-line hero-line--accent"><span class="hero-line__text">Adhiaksa</span></span>
                <span class="sr-only">Mobile and web developer</span>
            </h1>

            <div class="hero-role">
                <span class="role-box" data-i18n="hero.role">{{ $profile['title'] }}</span>
                <span class="role-note" data-i18n="hero.roleNote">Flutter · Laravel · PHP · Dart</span>
            </div>

            <ul
                class="hero-tags"
                aria-label="Fields and languages"
                data-i18n-aria-label="hero.tagsLabel"
                data-hero-tags
            >
                <li>IoT</li>
                <li>C</li>
                <li>C++</li>
            </ul>

            <p class="hero-lede" data-i18n="hero.lede">{{ $profile['tagline'] }}</p>

            <div class="hero-actions">
                <a class="btn btn--primary" href="#projects">
                    <span data-i18n="hero.ctaProjects">See selected work</span>
                    <x-site-icon name="arrow-down" :size="17" />
                </a>
                <a
                    class="btn btn--ghost"
                    href="{{ $profile['github'] }}"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <x-site-icon name="github" :size="17" />
                    <span data-i18n="hero.ctaGithub">GitHub</span>
                    <span class="sr-only" data-i18n="a11y.newTab">(opens in a new tab)</span>
                </a>
            </div>

            <p class="hero-note">
                <span class="note-mark" aria-hidden="true">✦</span>
                <span data-i18n="hero.note">{{ $profile['microcopy'] }}</span>
            </p>
        </div>

        <figure class="hero-plate" data-reveal="hero-plate" data-lens data-lens-label="Portrait">
            <span class="plate-stamp" aria-hidden="true">
                <span data-i18n="hero.stampPublic">PORTFOLIO</span>
                <span data-i18n="hero.stampWork">2026</span>
            </span>

            <div class="plate-frame">
                <img
                    src="{{ asset($profile['portrait']) }}"
                    alt="{{ $profile['portrait_alt'] }}"
                    data-i18n-alt="hero.artAlt"
                    width="720"
                    height="900"
                    fetchpriority="high"
                >
                <span class="plate-signature" aria-hidden="true"><span class="plate-signature__text">Bisma Adhiaksa</span></span>
            </div>
        </figure>
    </div>

    <div class="shell hero-foot">
        <a class="scroll-cue" href="#projects">
            <span class="scroll-cue-line" aria-hidden="true"></span>
            <span data-i18n="hero.turnPage">Selected work</span>
        </a>
        <span class="hero-edition" data-i18n="hero.edition">Mobile &amp; web &middot; Indonesia</span>
    </div>
</section>

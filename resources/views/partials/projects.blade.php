@php
    $ownershipClass = [
        'Team project' => 'tag--team',
        'Coursework' => 'tag--course',
        'Personal project' => 'tag--personal',
    ];

    $ownershipKeys = [
        'Team project' => 'ownership.team',
        'Coursework' => 'ownership.course',
        'Personal project' => 'ownership.personal',
    ];
@endphp

<section class="section projects" id="projects" aria-labelledby="projects-title">
    <div class="shell">
        <x-section-head
            number="02"
            eyebrow="Projects"
            eyebrow-key="projects.eyebrow"
            title="Selected work"
            title-key="projects.title"
            id="projects-title"
            lead="Five builds with code, documentation, and a clear record of who did what. Team work and coursework are marked."
            lead-key="projects.lead"
        />

        @if ($projects->isEmpty())
            <div class="empty-state">
                <p data-i18n="projects.empty">No case files are published yet. Add one in the studio.</p>
            </div>
        @else
            <div class="case-progress" data-case-progress aria-live="polite">
                <div class="case-progress-meta">
                    <span><strong data-case-opened>0</strong> / {{ $projects->count() }}</span>
                    <span data-i18n="projects.opened">files opened</span>
                </div>
                <span class="case-progress-track" aria-hidden="true"><span data-case-progress-bar></span></span>
                <p class="case-progress-complete" data-i18n="projects.complete" hidden>All files inspected. The next case is yours.</p>
            </div>

            <div class="case-grid">
                @foreach ($projects as $project)
                    <article class="case-file {{ $project->featured ? 'is-featured' : '' }}" aria-labelledby="project-{{ $project->slug }}">
                        <figure class="case-art {{ $project->art_kind === 'screenshot' ? 'is-screenshot' : '' }}" data-lens data-lens-label="Exhibit {{ $project->case_no }}">
                            <img
                                src="{{ asset($project->art_path) }}"
                                alt="{{ $project->art_alt }}"
                                data-project="{{ $project->slug }}"
                                data-project-alt
                                width="800"
                                height="600"
                                loading="{{ $loop->first ? 'eager' : 'lazy' }}"
                                decoding="async"
                            >
                        </figure>

                        <div class="case-content">
                            <div class="case-meta">
                                <span class="case-no"><span data-i18n="projects.case">Project</span> {{ $project->case_no }}</span>
                                <span class="tag {{ $ownershipClass[$project->ownership] ?? '' }}" data-i18n="{{ $ownershipKeys[$project->ownership] ?? '' }}">{{ $project->ownership }}</span>
                                @if ($project->status && $project->status !== 'Published')
                                    <span class="tag {{ $project->status === 'In progress' ? 'tag--progress' : 'tag--archived' }}" data-i18n="{{ $project->status === 'In progress' ? 'status.progress' : 'status.archived' }}">
                                        {{ $project->status }}
                                    </span>
                                @endif
                                <span class="case-year">{{ $project->year }}</span>
                            </div>

                            <h3 class="case-title" id="project-{{ $project->slug }}">{{ $project->title }}</h3>
                            <p class="case-subtitle" data-project="{{ $project->slug }}" data-project-text="subtitle">{{ $project->subtitle }}</p>
                            @if ($project->clue)
                                <p class="case-clue" data-project="{{ $project->slug }}" data-project-text="clue">
                                    <span class="case-clue-label" data-i18n="projects.clue">Question</span>
                                    {{ $project->clue }}
                                </p>
                            @endif
                            <p class="case-summary" data-project="{{ $project->slug }}" data-project-text="summary">{{ $project->summary }}</p>

                            <ul class="tech-tags" aria-label="Technologies used" data-i18n-aria-label="projects.techLabel">
                                @foreach ($project->tech ?? [] as $technology)
                                    <li>{{ $technology }}</li>
                                @endforeach
                            </ul>

                            <div class="case-actions">
                                <a
                                    class="text-link"
                                    href="{{ $project->repo_url }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <x-site-icon name="github" :size="15" />
                                    <span data-i18n="projects.source">Source</span>
                                    <span class="sr-only" data-i18n="a11y.newTab">(opens in a new tab)</span>
                                </a>

                                @if ($project->demo_url)
                                    <a
                                        class="text-link text-link--red"
                                        href="{{ $project->demo_url }}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <x-site-icon name="download" :size="15" />
                                        <span data-project="{{ $project->slug }}" data-project-text="demo_label">{{ $project->demo_label }}</span>
                                        <span class="sr-only" data-i18n="a11y.newTab">(opens in a new tab)</span>
                                    </a>
                                @endif

                                @if ($project->demo_note)
                                    <span class="demo-note" data-project="{{ $project->slug }}" data-project-text="demo_note">{{ $project->demo_note }}</span>
                                @endif
                            </div>

                            <details class="case-details" data-case-details>
                                <summary>
                                    <span data-i18n="projects.read">Project details</span>
                                    <span class="summary-mark" aria-hidden="true">
                                        <x-site-icon name="plus" :size="16" />
                                    </span>
                                </summary>

                                <div class="case-body">
                                    <div class="case-block">
                                        <h4 data-i18n="projects.problem">The problem</h4>
                                        <p data-project="{{ $project->slug }}" data-project-text="problem">{{ $project->problem }}</p>
                                    </div>

                                    <div class="case-block">
                                        <h4 data-i18n="projects.solution">The solution</h4>
                                        <p data-project="{{ $project->slug }}" data-project-text="solution">{{ $project->solution }}</p>
                                    </div>

                                    @if (! empty($project->implementation))
                                        <div class="case-block">
                                            <h4 data-i18n="projects.repoContents">What is in the repository</h4>
                                            <ul class="case-list">
                                                @foreach ($project->implementation as $item)
                                                    <li data-project="{{ $project->slug }}" data-project-field="implementation" data-project-index="{{ $loop->index }}">{{ $item }}</li>
                                                @endforeach
                                            </ul>
                                        </div>
                                    @endif

                                    @if (! empty($project->decisions))
                                        <div class="case-block">
                                            <h4 data-i18n="projects.decisions">Technical decisions</h4>
                                            <ul class="case-list">
                                                @foreach ($project->decisions as $item)
                                                    <li data-project="{{ $project->slug }}" data-project-field="decisions" data-project-index="{{ $loop->index }}">{{ $item }}</li>
                                                @endforeach
                                            </ul>
                                        </div>
                                    @endif

                                    @if (! empty($project->challenges))
                                        <div class="case-block">
                                            <h4 data-i18n="projects.challenges">Challenges</h4>
                                            <ul class="case-list">
                                                @foreach ($project->challenges as $item)
                                                    <li data-project="{{ $project->slug }}" data-project-field="challenges" data-project-index="{{ $loop->index }}">{{ $item }}</li>
                                                @endforeach
                                            </ul>
                                        </div>
                                    @endif

                                    @if (! empty($project->results))
                                        <div class="case-block">
                                            <h4 data-i18n="projects.results">Verifiable results</h4>
                                            <ul class="case-list">
                                                @foreach ($project->results as $item)
                                                    <li data-project="{{ $project->slug }}" data-project-field="results" data-project-index="{{ $loop->index }}">{{ $item }}</li>
                                                @endforeach
                                            </ul>
                                        </div>
                                    @endif

                                    <div class="evidence-note">
                                        <span class="evidence-label" data-i18n="projects.evidence">Evidence note</span>
                                        <p data-project="{{ $project->slug }}" data-project-text="evidence_note">{{ $project->evidence_note }}</p>
                                    </div>

                                    @if (! empty($project->gallery))
                                        <div class="case-gallery">
                                            @foreach ($project->gallery as $image)
                                                @php($imageSize = \App\Support\ImageSize::for($image))
                                                <img
                                                    src="{{ asset($image) }}"
                                                    alt="Application capture of {{ $project->title }}"
                                                    width="{{ $imageSize['width'] }}"
                                                    height="{{ $imageSize['height'] }}"
                                                    loading="lazy"
                                                    decoding="async"
                                                >
                                            @endforeach
                                        </div>
                                    @endif
                                </div>
                            </details>
                        </div>
                    </article>
                @endforeach
            </div>

            <div class="projects-foot">
                <p data-i18n="projects.footnote">
                    Every file links to its public repository. A demo link appears only for a verified live deployment.
                </p>
                <a
                    class="text-link"
                    href="https://github.com/Bisminee?tab=repositories"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <span data-i18n="projects.browse">Browse all repositories</span>
                    <x-site-icon name="arrow-up-right" :size="15" />
                    <span class="sr-only" data-i18n="a11y.newTab">(opens in a new tab)</span>
                </a>
            </div>
        @endif
    </div>
</section>

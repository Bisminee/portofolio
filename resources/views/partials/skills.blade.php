@php($groups = config('site.skill_groups'))

<section class="section skills section--paper" id="skills" aria-labelledby="skills-title">
    <div class="shell">
        <x-section-head
            number="03"
            eyebrow="Stack"
            eyebrow-key="skills.eyebrow"
            title="Practice"
            title-key="skills.title"
            id="skills-title"
            lead="Languages, frameworks, and tools I have used in documented work."
            lead-key="skills.lead"
        />

        <div class="skill-grid">
            @foreach ($groups as $group)
                <section class="skill-panel" aria-labelledby="skill-{{ $loop->index }}">
                    <span class="skill-number" aria-hidden="true">{{ $group['number'] }}</span>
                    <h3 class="skill-title" id="skill-{{ $loop->index }}" data-i18n="skills.group.{{ $loop->index }}.title">{{ $group['title'] }}</h3>
                    <p class="skill-note" data-i18n="skills.group.{{ $loop->index }}.note">{{ $group['note'] }}</p>
                    <ul class="skill-tags">
                        @foreach ($group['skills'] as $skill)
                            <li>{{ $skill }}</li>
                        @endforeach
                    </ul>
                </section>
            @endforeach
        </div>
    </div>
</section>

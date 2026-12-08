@php($journey = config('site.journey'))

<section class="section journey section--paper" id="journey" aria-labelledby="journey-title">
    <div class="shell">
        <x-section-head
            number="05"
            eyebrow="Timeline"
            eyebrow-key="journey.eyebrow"
            title="Timeline"
            title-key="journey.title"
            id="journey-title"
            lead="Repository activity from August 2024 to October 2026. Employment and education are omitted until confirmed."
            lead-key="journey.lead"
        />

        <ol class="timeline">
            @foreach ($journey as $entry)
                <li class="timeline-item">
                    <span class="timeline-period" data-journey-index="{{ $loop->index }}" data-journey-field="period">{{ $entry['period'] }}</span>
                    <div class="timeline-body">
                        <h3 data-journey-index="{{ $loop->index }}" data-journey-field="title">{{ $entry['title'] }}</h3>
                        <p data-journey-index="{{ $loop->index }}" data-journey-field="body">{{ $entry['body'] }}</p>
                    </div>
                </li>
            @endforeach
        </ol>
    </div>
</section>

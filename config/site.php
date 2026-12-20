<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Public profile
    |--------------------------------------------------------------------------
    | Only verified information is published here. Social links and education
    | details are confirmed by the portfolio owner. Update this file when those
    | details change.
    */
    'profile' => [
        'name' => 'Bisma Adhiaksa',
        'handle' => 'Bisminee',
        'title' => 'Mobile & Web Developer',
        'location' => 'Indonesia',
        'github' => 'https://github.com/Bisminee',
        'github_label' => 'github.com/Bisminee',
        'instagram' => 'https://www.instagram.com/bisma_.a/',
        'instagram_label' => '@bisma_.a',
        'linkedin' => 'https://www.linkedin.com/in/bisma-adhiaksa-679966332/',
        'linkedin_label' => 'Bisma Adhiaksa',
        'tagline' => 'I build mobile and web software: Flutter interfaces, Laravel systems, and the data layers that connect them.',
        'microcopy' => 'Every project links to a public repository. Team work and coursework are marked.',
        'availability' => 'Open to conversations about mobile development, web systems, IoT, and full-stack collaboration.',
        'email' => null,
        'portrait' => 'images/hero-portrait.svg',
        'portrait_alt' => 'Ink illustration of a hooded archivist beneath a gothic arch and blood moon with ravens; not a photograph.',
        'intro' => [
            'My public work pairs Flutter interfaces with Laravel systems: routing, state, schema design, admin panels, and the rules that keep an application predictable when it grows.',
            'Most of these projects started as coursework or team builds. I leave that context in. The repositories show migrations, refactors, and unfinished work; where ownership is unclear, the case file says so.',
            'Right now I am focusing on mobile architecture: clear boundaries, testable use cases, and on-device features that do not need a server round-trip. Flutter Architecture Lab is the clearest example.',
        ],
        'focus' => [
            ['label' => 'Mobile', 'value' => 'Flutter · Dart · Riverpod'],
            ['label' => 'Web systems', 'value' => 'Laravel · Livewire · Filament'],
            ['label' => 'Foundation', 'value' => 'PHP · Java · SQL · Git'],
        ],
    ],

    'facts' => [
        ['label' => 'Public repositories reviewed', 'value' => '28'],
        ['label' => 'Case files published', 'value' => '05'],
        ['label' => 'Primary stack', 'value' => 'Flutter · Laravel'],
        ['label' => 'Based in', 'value' => 'Indonesia'],
        [
            'label' => 'Education',
            'value' => 'Politeknik Negeri Malang',
            'detail' => 'Information Technology Department · D4 Informatics Engineering',
            'detail_key' => 'about.fact.5',
            'wide' => true,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Technical skills
    |--------------------------------------------------------------------------
    | Derived from repository evidence. No proficiency percentages are shown,
    | because a language appearing in one repository does not prove mastery.
    */
    'skill_groups' => [
        [
            'number' => 'I',
            'title' => 'Languages',
            'note' => 'Found in public repositories; depth varies by project.',
            'skills' => ['PHP', 'Dart', 'Java', 'Python', 'JavaScript', 'C', 'C++'],
        ],
        [
            'number' => 'II',
            'title' => 'Frameworks & libraries',
            'note' => 'Used in application code and recorded in project manifests.',
            'skills' => ['Laravel 12', 'Filament 4', 'Livewire', 'Flutter', 'Riverpod', 'go_router', 'pandas', 'scikit-learn', 'NumPy'],
        ],
        [
            'number' => 'III',
            'title' => 'Data & infrastructure',
            'note' => 'Evidence: schema design, migrations, and documented integrations.',
            'skills' => ['MySQL', 'SQLite', 'Google Sheets API', 'Firebase', 'CSV export', 'IoT'],
        ],
        [
            'number' => 'IV',
            'title' => 'Tools & practice',
            'note' => 'The working method visible in commit history and project docs.',
            'skills' => ['Git & GitHub', 'Composer', 'npm & Vite', 'Jupyter', 'Android Studio', 'PHPUnit', 'Feature branches & pull requests', 'Technical documentation'],
        ],
    ],

    'journey' => [
        [
            'period' => '2024',
            'title' => 'First public repositories',
            'body' => 'Java fundamentals and object-oriented coursework enter GitHub: arrays, methods, loops, and class design. The account’s public history begins in August 2024.',
        ],
        [
            'period' => '2024–2025',
            'title' => 'Data structures, by hand',
            'body' => 'Singly and doubly linked lists, stacks, queues, sorting, and a queue-based academic service simulation, implemented in Java with lab reports.',
        ],
        [
            'period' => '2025',
            'title' => 'Web foundations and Laravel',
            'body' => 'HTML, CSS, and JavaScript coursework gives way to Laravel: routing, migrations, Blade views, and a first point-of-sale schema.',
        ],
        [
            'period' => '2026',
            'title' => 'Production-shaped web systems',
            'body' => 'A multi-branch POS with Filament 4, Livewire, role-aware routes, face attendance, and Google Sheets integration. Schema evolution is visible across 30+ migrations.',
        ],
        [
            'period' => '2026',
            'title' => 'Mobile development and architecture',
            'body' => 'Flutter coursework moves from single screens to a feature-first clean-architecture refactor with unit tests, fake repositories, and before/after documentation.',
        ],
        [
            'period' => '2026',
            'title' => 'Applied machine learning',
            'body' => 'Jupyter notebooks cover preprocessing, classification, and clustering with pandas and scikit-learn, with each step recorded alongside the score.',
        ],
        [
            'period' => 'Oct 2026',
            'title' => 'Sera-Z v1.0.0',
            'body' => 'The five-person Sera-Z team publishes its first Android release: a Flutter wardrobe assistant with the app foundation complete and the model pipeline tracked publicly as work in progress.',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Beyond Code
    |--------------------------------------------------------------------------
    | Entries live in the beyond_skills table and are managed in the Filament
    | studio (/studio). The table is intentionally empty in the initial seed.
    | Supported fields: name, category, description, icon, sort_order,
    | is_visible. When no visible rows exist, the section renders an
    | intentional blank-panel state instead of fabricated examples.
    */
    'beyond_code' => [
        'eyebrow' => 'Interlude',
        'title' => 'Beyond Code',
        'subtitle' => 'A dedicated space for skills beyond programming.',
        'empty_note' => 'This panel is intentionally blank.',
        'empty_hint' => 'Entries will appear here once they are added in the studio.',
    ],
];

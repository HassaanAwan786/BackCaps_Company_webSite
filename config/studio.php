<?php

// Everything the public pages say about work, services, products and people.
// Only list work that is cleared for publication.

return [
    'email' => 'hello@backcaps.com',
    'legal_name' => 'BackCaps Software Solutions',

    // Values are what the server stores and the dashboard shows, so change them together.
    'service_options' => ['Mobile App Development', 'Web Development', 'UI/UX Design', 'AI & Machine Learning', 'Cloud Infrastructure', 'Something else'],
    'budget_options' => ['Not sure yet', 'Under $25k', '$25k - $50k', '$50k - $100k', '$100k+'],

    'more_work' => [
        ['Yorkshire Chai', 'Online shop for a tea brand', 'Web', 'http://yorkshirechaii.co.uk/'],
        ['GXG Trade', 'Trading platform website with live market data and its own CRM', 'Web', 'https://gxgtrade.com'],
        ['LifeKarts', 'Medicine ordering and doctor appointments', 'App design', null],
        ['Krixsen Cowork', 'Website and room booking for a coworking space', 'Web', null],
        ['Document Organiser', 'File storage and sync across devices', 'API, mobile', null],
        ['Material Scanner', 'Paper documents to clean PDFs with a phone camera', 'Mobile', null],
        ['Car listings site', 'Search by make, model, year and price, or list a car', 'Web', null],
        ['Sunnis4Marriage', 'Database and code clean-up for a matchmaking app', 'Backend', null],
    ],

    'services' => [
        ['Product design', 'User flows, a clickable prototype you can put in front of people, and finished Figma screens with the components engineers build from.', 'Hezzni', 'work.hezzni'],
        ['Mobile engineering', 'Native iOS and Android apps, or one Flutter codebase when that suits the budget better. You get store-ready builds and the source.', 'Delicacia Sphere', 'work.delicacia-sphere'],
        ['Web platforms and backends', 'Websites, shops and booking portals, with the database, admin panel and integrations behind them.', 'BackCAPS Logistics', 'work.backcaps-logistics'],
        ['Agentic AI', 'One of your workflows, mapped and rebuilt with AI agents, limited tool access and a person approving what matters.', 'How it works', 'services.agentic-ai'],
    ],
    'also' => ['Cloud hosting and DevOps', 'Security reviews', 'Digital marketing', 'Technical consulting'],

    'team' => [
        ['zohaib', 'Zohaib Ahmed', 'CEO and founder', 'Designs mobile products and builds them in SwiftUI and Flutter.', '/zohaib/'],
        ['hassaan', 'Muhammad Hassaan', 'COO and co-founder', 'Plans the architecture, from database schema to finished screen.', '/team/muhammad-hassaan'],
        ['ibnay', 'Syed Ibnay Hussain', 'Full-stack web lead', 'Leads Laravel and React projects through to deployment.', '/team/ibnay-hussain'],
        ['uzair', 'Uzair Ahmed', 'Product designer', 'Designs interfaces with an engineer’s eye for what is buildable.', null],
        ['waqar', 'Waqar Ahmed', 'Mobile team lead', 'Runs the mobile team and keeps the apps fast and maintainable.', null],
    ],
];

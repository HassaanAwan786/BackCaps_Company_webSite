<?php

// Everything the public pages say about work, services, products and people.
// Only list work that is cleared for publication.

return [
    'email' => 'hello@backcaps.com',
    'legal_name' => 'BackCaps Software Solutions',

    // Values are what the server stores and the dashboard shows, so change them together.
    'service_options' => ['Mobile App Development', 'Web Development', 'UI/UX Design', 'AI & Machine Learning', 'Cloud Infrastructure', 'Something else'],
    'budget_options' => ['Not sure yet', 'Under $25k', '$25k - $50k', '$50k - $100k', '$100k+'],

    // name, what it is, type, link, preview in public/assets/site
    'more_work' => [
        ['Yorkshire Chai', 'Online shop for a tea brand', 'Web', 'http://yorkshirechaii.co.uk/', 'panel-yorkshire-chai-640'],
        ['GXG Trade', 'Trading platform website with live market data and its own CRM', 'Web', 'https://gxgtrade.com', 'card-gxg-trade'],
        ['LifeKarts', 'Medicine ordering and doctor appointments', 'App design', null, 'card-lifekarts'],
        ['KariGhar', 'Home services, booked by date and time', 'App design', null, 'own-karighar-560'],
        ['Krixsen Cowork', 'Website and room booking for a coworking space', 'Web', null, 'card-krixsen'],
        ['Document Organiser', 'File storage and sync across devices', 'API, mobile', null, 'card-document-organiser'],
        ['Material Scanner', 'Paper documents to clean PDFs with a phone camera', 'Mobile', null, 'card-material-scanner'],
        ['Car listings site', 'Search by make, model, year and price, or list a car', 'Web', null, 'card-car-listings'],
        ['Sunnis4Marriage', 'Database and code clean-up for a matchmaking app', 'Backend', null, null],
    ],

    // key (matches resources/js/explorer.js), name, what you get, link text, route
    'services' => [
        ['design', 'Product design', 'User flows, a prototype you can put in front of people, and finished Figma screens with the components engineers build from.', 'See it in Hezzni', 'work.hezzni'],
        ['mobile', 'Mobile engineering', 'Native iOS and Android apps, or one Flutter codebase when that suits the budget better.', 'See it in Delicacia Sphere', 'work.delicacia-sphere'],
        ['web', 'Web engineering', 'Websites, shops and booking portals, with the database, admin panel and integrations behind them.', 'See it in BackCAPS Logistics', 'work.backcaps-logistics'],
        ['agents', 'Agentic AI', 'One of your workflows, mapped and rebuilt with AI agents, limited tool access and a person approving what matters.', 'How it works', 'services.agentic-ai'],
        ['cloud', 'Cloud infrastructure', 'Servers, deployments, backups and security checks, set up and looked after.', null, null],
        ['consulting', 'Technical consulting', 'A clear view of what to build, how to build it and what it takes, before you spend on it.', null, null],
    ],

    'team' => [
        ['zohaib', 'Zohaib Ahmed', 'CEO and founder', 'Designs mobile products and builds them in SwiftUI and Flutter.', '/zohaib/'],
        ['hassaan', 'Muhammad Hassaan', 'COO and co-founder', 'Plans the architecture, from database schema to finished screen.', '/team/muhammad-hassaan'],
        ['ibnay', 'Syed Ibnay Hussain', 'Full-stack web lead', 'Leads Laravel and React projects through to deployment.', '/team/ibnay-hussain'],
        ['uzair', 'Uzair Ahmed', 'Product designer', 'Designs interfaces with an engineer’s eye for what is buildable.', null],
        ['waqar', 'Waqar Ahmed', 'Mobile team lead', 'Runs the mobile team and keeps the apps fast and maintainable.', null],
    ],
];

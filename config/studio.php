<?php

// Everything the public pages say about work, services, products and people.
// Only list work that is cleared for publication.

return [
    'email' => 'hello@backcaps.com',
    'legal_name' => 'BackCAPS Software Solutions',

    // Values are what the server stores and the dashboard shows, so change them together.
    'service_options' => ['Mobile App Development', 'Web Development', 'UI/UX Design', 'AI & Machine Learning', 'Cloud Infrastructure', 'Something else'],
    'budget_options' => ['Not sure yet', 'Under $25k', '$25k - $50k', '$50k - $100k', '$100k+'],

    // scene in resources/js/show, name, what it is, where it opens, a short explanation
    'projects' => [
        ['hezzni', 'Hezzni', 'Ride booking for Morocco', '/zohaib/work/hezzni/',
            'A ride-booking platform with apps for passengers and drivers, and a dashboard for the company. The street map stays in view while the vehicle, time and destination change, so riders never lose their place.'],
        ['emberlog', 'Emberlog', 'Satellite fire record with a forecast for the week ahead', '/team/muhammad-hassaan#emberlog',
            'Two generations of NASA sensors count fires differently. Emberlog puts 26 years of their data in one unit, then gives each area a chance of fire for the coming week and shows the reasons behind it.'],
        ['parcel', 'BackCAPS Logistics', 'One parcel, three people', '/zohaib/work/backcaps-logistics/',
            'One parcel, followed through three views. The customer picks a box size, the dispatcher assigns a truck and a driver, and everyone reads the same status until it arrives.'],
        ['zktraders', 'ZK Traders Management', 'Billing, stock and returns for a tile showroom', '/team/muhammad-hassaan#zk-traders',
            'A Windows app for a tile, sanitary and solar showroom. It bills full boxes and loose tiles on one line, takes returns, and keeps stock, dues and profit up to date without an internet connection.'],
        ['buddy', 'Spoken Buddy', 'Speaking practice with an AI partner', '/zohaib/work/spoken-buddy/',
            'People learning English talk out loud with an AI partner. The app points at the sounds that were off, so there is something to say again, and learners can practise with each other too.'],
        ['revstamp', 'Revstamp', 'Document control for construction projects', '/team/waqar-ahmed#revstamp',
            'Construction projects run on drawings and approvals. Revstamp keeps every document, revision and deadline in one register, gives each a clear answer, and shows the team what is overdue.'],
        ['fitness', 'mNaeem Fitness', 'Workouts, nutrition and bookings for a coach’s clients', '/team/muhammad-hassaan#mnaeem-fitness',
            'One place for a personal trainer’s clients. They log their lifts, work out calories and macros, book gym slots and sessions, and ask a chat assistant about training and diet.'],
        ['lifekarts', 'LifeKarts', 'Medicine ordering and doctor appointments', '/zohaib/work/lifekarts/',
            'A prototype for an online pharmacy. Customers send a prescription and check the medicines matched to it before they pay, and they can book a doctor from the same app.'],
        ['khushu', 'Khushu', 'Prayer times, Qibla direction and a quiet phone', '/team/waqar-ahmed#khushu',
            'Prayer times for the day with a reminder before each one, and a compass that points to the Qibla. The phone can switch to silent around each prayer by itself.'],
        ['hackathon', 'Hackathon Score Determiner', 'Judging, from the first score to the final ranking', '/team/muhammad-hassaan#hackathon-score-determiner',
            'Every judge scores with the same written guide, and marks lock once they are sent. Averages and capped grace marks then work out the ranking, ready to print as a report.'],
        ['skybill', 'SkyBill', 'Billing and stock for small shops, on a phone', '/team/waqar-ahmed#skybill',
            'A shopkeeper manages products, customers and suppliers, and makes a full invoice or a quick mini bill. Sales, expenses and stock come together in simple reports.'],
        ['sellnest', 'SellNest', 'A marketplace where listing takes three steps', '/zohaib/work/sellnest/',
            'A buy-and-sell app that starts with photos, because that is what a seller already has. The design suggests a title and price, the seller edits both, and the listing is ready in three short steps.'],
        ['deenai', 'DeenAI', 'Islamic questions, with answers a scholar can check', '/team/waqar-ahmed#deenai',
            'Ask a question in your own words and get an answer written by AI. A scholar can be asked to verify, respond to or reject it, and questions can stay private.'],
        ['scanner', 'Material Scanner', 'Paper to clean pages with a phone camera', '/zohaib/work/material-scanner/',
            'An Android app that turns paper into clean pages. It finds the edges, straightens the sheet, applies a filter and keeps everything in folders.'],
        ['cowork', 'Krixsen Cowork', 'Website and room booking for a coworking space', '/zohaib/work/web/',
            'A company website and a portal for a coworking space. Members see which rooms are free in a grid before they book, and the team manages rooms and members in the same place.'],
    ],

    // name, what it is, link
    'more_work' => [
        ['Yorkshire Chai', 'Online shop for a tea brand', 'http://yorkshirechaii.co.uk/'],
        ['GXG Trade', 'Trading platform website with live market data and its own CRM', 'https://gxgtrade.com'],
        ['Document Organiser', 'File storage and sync across devices', null],
        ['Car listings site', 'Search by make, model, year and price, or list a car', null],
        ['Sunnis4Marriage', 'Database and code clean-up for a matchmaking app', null],
    ],

    // key (matches resources/js/explorer.js), name, what you get, link text, address
    'services' => [
        ['design', 'Product design', 'User flows, a prototype you can put in front of people, and finished Figma screens with the components engineers build from.', 'See it in Hezzni', '/zohaib/work/hezzni/'],
        ['mobile', 'Mobile engineering', 'Native iOS and Android apps, or one Flutter codebase when that suits the budget better.', 'See it in Delicacia Sphere', '/work/delicacia-sphere'],
        ['web', 'Web engineering', 'Websites, shops and booking portals, with the database, admin panel and integrations behind them.', 'See it in BackCAPS Logistics', '/zohaib/work/backcaps-logistics/'],
        ['agents', 'Agentic AI', 'One of your workflows, mapped and rebuilt with AI agents, limited tool access and a person approving what matters.', 'How it works', '/services/agentic-ai'],
        ['cloud', 'Cloud infrastructure', 'Servers, deployments, backups and security checks, set up and looked after.', null, null],
        ['consulting', 'Technical consulting', 'A clear view of what to build, how to build it and what it takes, before you spend on it.', null, null],
    ],

    'team' => [
        ['zohaib', 'Zohaib Ahmed', 'CEO and founder', 'Designs mobile products and builds them in SwiftUI and Flutter.', '/zohaib/'],
        ['hassaan', 'Muhammad Hassaan', 'COO and co-founder', 'Plans the architecture, from database schema to finished screen.', '/team/muhammad-hassaan'],
        ['ibnay', 'Syed Ibnay Hussain', 'Full-stack web lead', 'Leads Laravel and React projects through to deployment.', '/team/ibnay-hussain'],
        ['uzair', 'Uzair Ahmed', 'Product designer', 'Designs interfaces with an engineer’s eye for what is buildable.', null],
        ['waqar-ahmed', 'Waqar Ahmed', 'Mobile team lead', 'Runs the mobile team and keeps the apps fast and maintainable.', '/team/waqar-ahmed'],
    ],
];

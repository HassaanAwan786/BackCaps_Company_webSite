import { Head } from '@inertiajs/react';
import './hassaan/hassaan.css';
import { Route } from './hassaan/Route';
import { Navbar } from './hassaan/Navbar';
import { Hero } from './hassaan/Hero';
import { About } from './hassaan/About';
import { WhatIDo } from './hassaan/WhatIDo';
import { Skills } from './hassaan/Skills';
import { Projects } from './hassaan/Projects';
import { Experience } from './hassaan/Experience';
import { Certificates } from './hassaan/Certificates';
import { Contact } from './hassaan/Contact';
import { Footer } from './hassaan/Footer';

// One road from Sohawa to Islamabad. Route draws it and follows the scroll; everything else is ordinary page content.
export default function MuhammadHassaan() {
  return (
    <div className="hr" data-mode="waiting">
      <Head title="Muhammad Hassaan - COO & Co-Founder" />
      <Route />
      <Navbar />
      <main>
        <Hero />
        <About />
        <WhatIDo />
        <Skills />
        <Projects />
        <Experience />
        <Certificates />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

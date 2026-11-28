"use client";

import { useState } from "react";

const projects = [
  {
    number: "01",
    name: "HERmony",
    type: "FULL-STACK · WOMEN'S WELLNESS",
    status: "IN DEVELOPMENT",
    summary:
      "A wellness space built around cycle awareness, mood tracking, journaling and practical everyday support.",
    role: "Product concept, frontend and backend development",
    stack: ["Next.js", "React", "Tailwind CSS", "Django REST", "PostgreSQL", "Gemini"],
    details:
      "Designed the application flow across cycle, mood, journal and wellness features. Worked across a Next.js frontend and Django REST backend, with authentication and data persistence as core parts of the build.",
    link: "https://github.com/debopriyadebnath",
    linkLabel: "Explore GitHub",
    tone: "rose",
  },
  {
    number: "02",
    name: "LifeOS",
    type: "FULL-STACK · PERSONAL PRODUCTIVITY",
    status: "IN DEVELOPMENT",
    summary:
      "A personal operating system concept bringing everyday planning and useful information into one dashboard.",
    role: "Full-stack development",
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "PostgreSQL"],
    details:
      "Built the dashboard experience with a Next.js App Router frontend and a PostgreSQL-backed application setup. The current focus is on making the experience modular, useful and easy to extend.",
    link: "https://github.com/debopriyadebnath",
    linkLabel: "Explore GitHub",
    tone: "paper",
  },
  {
    number: "03",
    name: "EcoLocal",
    type: "HACKATHON PROJECT · SUSTAINABILITY",
    status: "HACKATHON BUILD",
    summary:
      "A project developed for Hack4Bengal 4.0, exploring a more local and accessible way to discover sustainable options.",
    role: "Core development contribution",
    stack: ["Python", "Web Development", "Git", "GitHub"],
    details:
      "Built as part of a hackathon team. The project gave me experience turning an idea into a working prototype under time constraints and collaborating through GitHub.",
    link: "https://github.com/debopriyadebnath/ecolocal",
    linkLabel: "View repository",
    tone: "wine",
  },
  {
    number: "04",
    name: "ZENTRY",
    type: "MOBILE · AI-ASSISTED WORKFLOW",
    status: "PROJECT BUILD",
    summary:
      "A mobile application experiment combining an Expo / React Native client with an OCR-assisted workflow.",
    role: "Application development",
    stack: ["Expo", "React Native", "Express", "Prisma", "NeonDB", "Gemini"],
    details:
      "Worked with a mobile-first stack, authentication, a backend API and Gemini-powered OCR functionality. This project strengthened my understanding of connecting client experiences to backend services.",
    link: "https://github.com/debopriyadebnath",
    linkLabel: "Explore GitHub",
    tone: "rose",
  },
];

const skills = [
  ["LANGUAGES", "Python", "C++", "JavaScript"],
  ["FRONTEND", "HTML", "CSS", "React", "Next.js", "Tailwind CSS"],
  ["BACKEND", "Django", "Django REST Framework", "Express"],
  ["DATABASES", "MySQL", "PostgreSQL", "NeonDB"],
  ["TOOLS & PRACTICE", "Git", "GitHub", "Docker (learning)", "REST APIs"],
  ["INTERESTS", "Full-stack development", "AI / ML", "Applied AI"],
];

const timeline = [
  {
    date: "2026 — PRESENT",
    title: "Content Co-Head",
    org: "Eclectica · Media Team",
    note: "Coordinating content contributions and editorial work for the student magazine.",
  },
  {
    date: "2025 — PRESENT",
    title: "Media Team Member",
    org: "Eclectica",
    note: "Contributing to student-led media and creative initiatives.",
  },
  {
    date: "2025",
    title: "Builder",
    org: "Girls Who Yap Fellowship 2.0 · DoraDAO",
    note: "Participating in a builder-focused community and its projects.",
  },
  {
    date: "2025",
    title: "Hackathon participant",
    org: "Hack4Bengal 4.0 · Diversion · HackNITR",
    note: "Collaborative project building, prototyping and learning under time constraints.",
  },
];

export default function Home() {
  const [activeProject, setActiveProject] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText("YOUR_EMAIL_HERE");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = "mailto:YOUR_EMAIL_HERE";
    }
  }

  return (
    <main>
      <div className="grain" aria-hidden="true" />
      <header className="topbar">
        <a className="wordmark" href="#top">DEBOPRIYA<span>®</span></a>
        <div className="top-status"><i /> OPEN TO SOFTWARE OPPORTUNITIES</div>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
          {menuOpen ? "CLOSE −" : "INDEX +"}
        </button>
        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"}>
          <a href="#work" onClick={() => setMenuOpen(false)}>WORK</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT</a>
          <a href="#experience" onClick={() => setMenuOpen(false)}>EXPERIENCE</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>CONTACT ↗</a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-meta"><span>KOLKATA, INDIA</span><span>SOFTWARE × CREATIVITY</span><span>PORTFOLIO / 2026</span></div>
        <div className="hero-main">
          <div className="hero-copy">
            <p className="eyebrow">HELLO WORLD. I'M</p>
            <h1>Debopriya<span className="period">.</span><br /><em>Debnath</em></h1>
            <p className="hero-intro">I build digital products with thoughtful interfaces and practical engineering. Currently exploring full-stack development, AI and the space where technology meets everyday life.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work">EXPLORE MY WORK <span>↘</span></a>
              <a className="text-link" href="https://www.linkedin.com/in/debopriya-debnath-159184330/" target="_blank" rel="noreferrer">LET'S CONNECT ↗</a>
            </div>
          </div>
          <div className="hero-art">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="portrait-frame">
              <div className="portrait-placeholder">
                <span className="portrait-cross">✳</span>
                <span>YOUR<br />PHOTO<br />GOES HERE</span>
                <small>FIG. 01 — DEBO, IRL</small>
              </div>
            </div>
            <div className="floating-note note-top">BUILDING THINGS<br />THAT FEEL USEFUL.</div>
            <div className="floating-note note-bottom">PART LOGIC<br />PART EVERYTHING ELSE ♡</div>
            <span className="hero-index">01 / 09</span>
          </div>
        </div>
        <div className="hero-bottom"><span>COMPUTER SCIENCE STUDENT · ASPIRING SOFTWARE ENGINEER</span><a href="#about">SCROLL TO EXPLORE ↓</a></div>
      </section>

      <section className="ticker" aria-label="Areas of interest">
        <div className="ticker-track"><span>BUILD</span><b>✳</b><span>LEARN</span><b>✳</b><span>SHIP</span><b>✳</b><span>REPEAT</span><b>✳</b><span>BUILD</span><b>✳</b><span>LEARN</span><b>✳</b><span>SHIP</span><b>✳</b><span>REPEAT</span><b>✳</b></div>
      </section>

      <section className="section about-section" id="about">
        <div className="section-heading"><span>01 / A LITTLE ABOUT ME</span><span className="heading-line" /><span>THE PERSON BEHIND THE CODE</span></div>
        <div className="about-grid">
          <div><h2 className="editorial-heading">Part coder.<br /><em>Part everything.</em><br />Still becoming.</h2><p className="hand-note">always curious. ♡</p></div>
          <div className="about-copy"><p className="large-copy">I'm Debopriya, an Electronics & Computer Science undergraduate at Techno Main Salt Lake, focused on building a career in software development.</p><p>I enjoy working across the stack: shaping an interface, connecting it to an API, thinking through data and figuring out why something isn't working. I’m especially interested in full-stack development and applied AI.</p><p>Outside the editor, I’m usually taking photographs, writing, collecting references or finding a new little thing to get obsessed with.</p><div className="about-facts"><div><small>BASED IN</small><strong>Kolkata, IN</strong></div><div><small>EDUCATION</small><strong>B.Tech · 2024–2028</strong></div><div><small>FOCUS</small><strong>Software Engineering</strong></div></div></div>
        </div>
      </section>

      <section className="section work-section" id="work">
        <div className="section-heading"><span>02 / THINGS I'VE BUILT</span><span className="heading-line" /><span>SELECTED PROJECTS</span></div>
        <div className="work-intro"><h2 className="editorial-heading">Ideas, meet<br /><em>implementation.</em></h2><p>Some things I've built, some things I'm still figuring out. Each one taught me something about turning an idea into a working product.</p></div>
        <div className="project-layout">
          <div className="project-list" role="tablist" aria-label="Projects">
            {projects.map((project, index) => <button key={project.number} className={activeProject === index ? "project-tab active" : "project-tab"} onClick={() => setActiveProject(index)} role="tab" aria-selected={activeProject === index}><span>{project.number}</span><strong>{project.name}</strong><span className="tab-arrow">↗</span></button>)}
          </div>
          <article className={`project-detail ${projects[activeProject].tone}`} role="tabpanel">
            <div className="project-detail-top"><span>{projects[activeProject].type}</span><span className="status">{projects[activeProject].status}</span></div>
            <div className="project-visual">
              <div className="visual-window"><div className="window-bar"><span>● ● ●</span><span>{projects[activeProject].name.toLowerCase()}.app</span><span>↗</span></div><div className="visual-content"><span className="visual-kicker">SELECTED BUILD / {projects[activeProject].number}</span><strong>{projects[activeProject].name}</strong><i>DESIGNING & BUILDING WITH INTENTION.</i><div className="visual-squares"><b /><b /><b /></div></div></div>
              <span className="visual-stamp">DEBO.EXE<br />PROJECT FILE</span>
            </div>
            <div className="project-description"><h3>{projects[activeProject].summary}</h3><p>{projects[activeProject].details}</p><div className="project-role"><small>MY ROLE</small><strong>{projects[activeProject].role}</strong></div><div className="stack">{projects[activeProject].stack.map(item => <span key={item}>{item}</span>)}</div><a className="project-link" href={projects[activeProject].link} target="_blank" rel="noreferrer">{projects[activeProject].linkLabel} ↗</a></div>
          </article>
        </div>
        <p className="honesty-note">PROJECT STATUS IS LABELLED HONESTLY. MORE CASE STUDY DETAILS AND DEMOS WILL BE ADDED AS BUILDS ARE READY.</p>
      </section>

      <section className="section skills-section" id="skills">
        <div className="section-heading"><span>03 / MY TOOLKIT</span><span className="heading-line" /><span>TOOLS I WORK WITH</span></div>
        <div className="skills-header"><h2 className="editorial-heading">The stuff<br /><em>under the hood.</em></h2><p>A growing toolkit. I care more about understanding how things work than collecting logos.</p></div>
        <div className="skills-grid">{skills.map(([label, ...items]) => <div className="skill-group" key={label}><small>{label}</small><div>{items.map(item => <span key={item}>{item}</span>)}</div></div>)}</div>
      </section>

      <section className="section experience-section" id="experience">
        <div className="section-heading"><span>04 / MY INTERNET RESUME</span><span className="heading-line" /><span>EXPERIENCE & COMMUNITY</span></div>
        <div className="experience-grid"><div><h2 className="editorial-heading">Learning by<br /><em>doing things.</em></h2><p className="experience-intro">A mix of student leadership, community building and collaborative project work.</p><a className="button button-outline" href="https://www.linkedin.com/in/debopriya-debnath-159184330/" target="_blank" rel="noreferrer">MORE ON LINKEDIN ↗</a></div><div className="timeline">{timeline.map((item, index) => <article className="timeline-item" key={item.title + item.date}><div className="timeline-date">{item.date}</div><div className="timeline-content"><span>0{index + 1}</span><h3>{item.title}</h3><strong>{item.org}</strong><p>{item.note}</p></div></article>)}</div></div>
        <div className="education-strip"><span>EDUCATION</span><div><strong>Techno Main Salt Lake</strong><small>B.Tech · Electronics & Computer Science · 2024–2028</small></div><span>KOLKATA, INDIA</span></div>
      </section>

      <section className="section learning-section">
        <div className="section-heading"><span>05 / CURRENTLY OBSESSED WITH</span><span className="heading-line" /><span>ALWAYS IN PROGRESS</span></div>
        <div className="learning-grid"><h2 className="editorial-heading">Curiosity is<br /><em>a feature.</em></h2><div className="learning-list"><div><span>01</span><strong>Data structures & algorithms</strong><small>Practising problem-solving in C++</small></div><div><span>02</span><strong>Full-stack engineering</strong><small>Building stronger frontend and backend fundamentals</small></div><div><span>03</span><strong>AI & machine learning</strong><small>Exploring practical applications and intelligent workflows</small></div><div><span>04</span><strong>Better product thinking</strong><small>Making software useful, clear and thoughtful</small></div></div></div>
      </section>

      <section className="section outside-section">
        <div className="section-heading"><span>06 / OUTSIDE THE SCREEN</span><span className="heading-line" /><span>THE OTHER SIDE OF ME</span></div>
        <div className="outside-grid"><h2 className="editorial-heading">Life isn't<br /><em>just a commit.</em></h2><div className="outside-copy"><p>Photography, writing, fashion, little city walks and documenting ordinary days. Creativity keeps me observant, and I like bringing that same curiosity into the things I build.</p><div className="outside-tags"><span>PHOTOGRAPHY</span><span>WRITING</span><span>VISUAL CULTURE</span><span>EVERYDAY LIFE</span></div><p className="hand-note">collecting moments, not just milestones ♡</p></div></div>
      </section>

      <footer className="contact-section" id="contact">
        <div className="section-heading"><span>07 / LET'S CONNECT</span><span className="heading-line" /><span>END OF PAGE, START OF SOMETHING</span></div>
        <p className="eyebrow">HAVE A GOOD ONE IN MIND?</p><h2>Let's make<br /><em>something matter.</em></h2>
        <div className="contact-bottom"><div><p>I'm open to software internships, collaborations and conversations about building useful things.</p><button className="button button-primary" onClick={copyEmail}>{copied ? "EMAIL COPIED ✓" : "COPY MY EMAIL ↗"}</button></div><div className="social-links"><a href="https://github.com/debopriyadebnath" target="_blank" rel="noreferrer">GITHUB ↗</a><a href="https://www.linkedin.com/in/debopriya-debnath-159184330/" target="_blank" rel="noreferrer">LINKEDIN ↗</a><a href="mailto:YOUR_EMAIL_HERE">EMAIL ↗</a></div></div>
        <div className="footer-line"><a href="#top">DEBOPRIYA®</a><span>DESIGNED & BUILT WITH INTENTION · 2026</span><a href="#top">BACK TO TOP ↑</a></div>
      </footer>
    </main>
  );
}

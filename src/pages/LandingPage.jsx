import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_HOME = {
  admin: '/dashboard',
  managing_director: '/dashboard',
  inventory_officer: '/stock',
  production_manager: '/production',
  purchasing_manager: '/purchasing',
  sales_officer: '/sales',
  accountant: '/ledger',
};

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const handlePortalAccess = () => {
    if (isAuthenticated && user?.role) {
      const destination = ROLE_HOME[user.role] || '/dashboard';
      navigate(destination);
    } else {
      navigate('/login');
    }
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="landing-container">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-logo-wrapper">
          <svg
            className="logo-glow"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--neon-cyan)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M9 9h6v6H9z" />
            <path d="M9 1v3" />
            <path d="M15 1v3" />
            <path d="M9 20v3" />
            <path d="M15 20v3" />
            <path d="M20 9h3" />
            <path d="M20 15h3" />
            <path d="M1 9h3" />
            <path d="M1 15h3" />
          </svg>
          <span>Modern Electronics</span>
        </div>
        
        <div className="landing-nav-links">
          <span className="landing-nav-link" onClick={() => scrollToSection('vision')}>
            Vision & Mission
          </span>
          <span className="landing-nav-link" onClick={() => scrollToSection('values')}>
            Core Values
          </span>
          <span className="landing-nav-link" onClick={() => scrollToSection('cleanroom')}>
            Cleanroom Showcase
          </span>
          <button className="btn-cyber btn-cyber--primary" onClick={handlePortalAccess}>
            {isAuthenticated ? 'Go to Workspace' : 'Employee Sign In'}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="landing-hero">
        <div className="hero-glow-orb"></div>
        
        {/* Animated Background Circuit SVGs */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.15, pointerEvents: 'none' }}>
          <svg width="100%" height="100%">
            {/* Trace 1 */}
            <path
              d="M 50 100 L 300 100 L 400 200 L 400 450 L 600 450 L 700 550"
              fill="none"
              stroke="var(--neon-cyan)"
              strokeWidth="2"
              strokeDasharray="8 6"
            />
            <circle cx="50" cy="100" r="4" fill="var(--neon-cyan)" />
            <circle cx="700" cy="550" r="4" fill="var(--neon-cyan)" />

            {/* Trace 2 */}
            <path
              d="M 1200 100 L 950 100 L 850 200 L 850 400 L 1000 550 L 1000 700"
              fill="none"
              stroke="var(--neon-purple)"
              strokeWidth="2"
              strokeDasharray="12 4"
            />
            <circle cx="1200" cy="100" r="4" fill="var(--neon-purple)" />
            <circle cx="1000" cy="700" r="4" fill="var(--neon-purple)" />

            {/* Microchip representation in center bg */}
            <rect x="550" y="200" width="120" height="120" rx="10" fill="none" stroke="var(--neon-cyan)" strokeWidth="1" />
            <line x1="550" y1="230" x2="520" y2="230" stroke="var(--neon-cyan)" strokeWidth="2" />
            <line x1="550" y1="260" x2="520" y2="260" stroke="var(--neon-cyan)" strokeWidth="2" />
            <line x1="550" y1="290" x2="520" y2="290" stroke="var(--neon-cyan)" strokeWidth="2" />
            <line x1="670" y1="230" x2="700" y2="230" stroke="var(--neon-cyan)" strokeWidth="2" />
            <line x1="670" y1="260" x2="700" y2="260" stroke="var(--neon-cyan)" strokeWidth="2" />
            <line x1="670" y1="290" x2="700" y2="290" stroke="var(--neon-cyan)" strokeWidth="2" />
          </svg>
        </div>

        <div className="hero-content">
          <div className="cyber-badge">
            <span className="cyber-badge-dot"></span>
            Precision Engineering Dashboard
          </div>
          <h1>
            Engineering the Neural Connections <br />
            <span>of Tomorrow's Technology</span>
          </h1>
          <p className="hero-lead">
            Welcome, Creator. At Modern Electronics, your precision, dedication, and expertise build the foundational architecture of the modern digital world. Every trace you print and component you place powers human progress.
          </p>
          <div className="hero-ctas">
            <button className="btn-cyber btn-cyber--primary" onClick={handlePortalAccess}>
              {isAuthenticated ? 'Go to Employee Workspace' : 'Enter Employee Portal'}
            </button>
            <button className="btn-cyber" onClick={() => scrollToSection('vision')}>
              Explore Company Mission
            </button>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <section className="landing-stats">
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-num">&lt; 0.0001%</div>
            <div className="stat-label">Defect Tolerance</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">100M+</div>
            <div className="stat-label">Traces Fabricated</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">Class 100</div>
            <div className="stat-label">Cleanroom Standard</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">100%</div>
            <div className="stat-label">Empowered Workforce</div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section id="vision" className="landing-vision-mission">
        <div className="cyber-card">
          <div className="vision-mission-icon">👁️‍🗨️</div>
          <h2>Our Vision</h2>
          <p>
            To lead the global frontier of semiconductor and advanced printed circuit board fabrication. We aim to construct the essential neurological networks for the next generation of artificial intelligence, high-reliability aerospace, and life-critical medical technologies, setting the benchmark for zero-defect precision.
          </p>
        </div>

        <div className="cyber-card">
          <div className="vision-mission-icon">🚀</div>
          <h2>Our Mission</h2>
          <p>
            We empower our production engineers, quality checkers, inventory officers, and planners with cutting-edge tools and a culture of absolute responsibility. Together, we translate complex silicon designs into flawless physical hardware, delivering high-frequency, multi-layered circuit assemblies that elevate human capability.
          </p>
        </div>
      </section>

      {/* Core Values Section */}
      <section id="values" className="landing-values">
        <div className="section-title">
          <h2>Traces of Excellence</h2>
          <p>The core values routing our decisions, operations, and synergy</p>
        </div>

        <div className="values-grid">
          <div className="cyber-card value-card">
            <span className="value-num">01</span>
            <h3>
              <span className="value-dot"></span>
              Micro-Precision
            </h3>
            <p>
              In our line of work, a single micron determines success or failure. We hold ourselves to micro-level standards of detail and craftsmanship, treating every solder and trace as a critical pathway.
            </p>
          </div>

          <div className="cyber-card value-card">
            <span className="value-num">02</span>
            <h3>
              <span className="value-dot"></span>
              Parallel Synergy
            </h3>
            <p>
              Like parallel components in a complex schematic, our roles—from cleanroom technician to accountant—operate in perfect alignment. We achieve maximum output through collaborative clarity.
            </p>
          </div>

          <div className="cyber-card value-card">
            <span className="value-num">03</span>
            <h3>
              <span className="value-dot"></span>
              Continuous Iteration
            </h3>
            <p>
              Technology upgrades at exponential rates, and so do we. We continually optimize our processes, upgrade our technical skills, and refine our ERP workflows to remain at the absolute cutting edge.
            </p>
          </div>

          <div className="cyber-card value-card">
            <span className="value-num">04</span>
            <h3>
              <span className="value-dot"></span>
              Cleanroom Integrity
            </h3>
            <p>
              Integrity is our absolute mask. We maintain clean processes, environmental transparency, and total honesty in our ledger, sales, and inventory management. Trust is our primary conductor.
            </p>
          </div>
        </div>
      </section>

      {/* Cleanroom Showcase Section */}
      <section id="cleanroom" className="landing-showcase">
        <div className="showcase-content">
          <div className="cyber-badge">Class 100 ISO Cleanroom</div>
          <h2>Where Silicon Meets Precision</h2>
          <p>
            Our manufacturing facility operates under the highest cleanroom standards, limiting airborne particles to under 100 per cubic foot. Equipped with state-of-the-art automated Pick-and-Place robots, laser inspection systems, and advanced wave soldering setups.
          </p>
          <div className="quote-box">
            "Your commitment to static-free protocols and micro-inspection ensures that our circuits perform flawlessly in critical aerospace and medical hardware."
          </div>
        </div>

        <div className="showcase-image-wrapper">
          <img
            className="showcase-image"
            src="/cleanroom_assembly.png"
            alt="Futuristic Cleanroom Assembly Line"
          />
          <div className="showcase-overlay">
            <div className="showcase-tag">Modern Electronics Cleanroom Assembly Line 1</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-logo">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--neon-cyan)"
            strokeWidth="2"
          >
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M9 9h6v6H9z" />
          </svg>
          <span>Modern Electronics</span>
        </div>
        <p className="footer-quote">
          "The future is printed, trace by trace. Thank you for building it."
        </p>
        <p className="footer-copyright">
          © {new Date().getFullYear()} Modern Electronics Inc. All internal operations protected by secure token gateway.
        </p>
      </footer>
    </div>
  );
}

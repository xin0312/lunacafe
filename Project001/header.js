class LunaHeader extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="announcement">
        <span>GOOD DAYS START HERE</span>
        <span class="announcement-dot">✳</span>
        <span>WEEKDAYS 9:00 AM — 9:00 PM · WEEKENDS 10:00 AM — 10:00 PM</span>
      </div>
      <header class="site-header">
        <a class="brand" href="#home" aria-label="Luna Café home">
          <span class="brand-mark">l<span>✳</span></span>
          <span class="brand-name">LUNA <i>CAFÉ</i></span>
        </a>
        <button class="menu-toggle" aria-label="Open navigation" aria-expanded="false">
          <span></span><span></span>
        </button>
        <nav class="main-nav" aria-label="Main navigation">
          <a href="#home">Home</a>
          <a href="#menu">Our menu</a>
          <a href="#about">Our story</a>
          <a href="#contact">Find us</a>
          <a class="nav-book" href="#reservation">Book a table <span>↗</span></a>
        </nav>
      </header>`;
  }
}

customElements.define('luna-header', LunaHeader);

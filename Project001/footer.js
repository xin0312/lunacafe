class LunaFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="footer">
        <a class="brand footer-brand" href="#home">
          <span class="brand-mark">l<span>✳</span></span>
          <span class="brand-name">LUNA <i>CAFÉ</i></span>
        </a>
        <span>GOOD DAYS START HERE.</span>
        <span>© 2026 LUNA CAFÉ. MADE WITH CARE.</span>
      </footer>`;
  }
}

customElements.define('luna-footer', LunaFooter);

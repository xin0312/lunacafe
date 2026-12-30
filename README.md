# Luna Café

A responsive, single-page café website built with plain HTML, CSS, and JavaScript. Open `index.html` in a browser to view it.

## Included

- Home, menu, about, reservation, and contact sections with responsive navigation
- Reusable `<luna-header>` and `<luna-footer>` custom elements, defined in `header.js` and `footer.js`
- Menu category filters
- Reservation form with required-field checks, email delivery via FormSubmit, and an inline confirmation state
- Generated café hero photography in `public/luna-hero.png`

## Before launch

The café address, phone number, menu prices, and Instagram destination are sample content. Reservation requests are sent to `leechealxin1@gmail.com` through FormSubmit. The recipient must confirm the activation email FormSubmit sends after the first request before delivery begins. FormSubmit may retain submissions in its archive for 30 days; review its current [documentation](https://formsubmit.co/documentation) before launch.

FormSubmit does not accept submissions when the page is opened directly as a `file://` URL. For local preview, start a web server from this folder and open its HTTP URL:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

To reuse the header or footer on another page, include its custom element tag and load its matching script before the page interaction script:

```html
<luna-header></luna-header>
<luna-footer></luna-footer>
<script src="header.js"></script>
<script src="footer.js"></script>
```

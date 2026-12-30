# Luna Café

A responsive, single-page café website built with plain HTML, CSS, and JavaScript. Open `index.html` in a browser to view it.

## Included

- Home, menu, about, reservation, and contact sections with responsive navigation
- Reusable `<luna-header>` and `<luna-footer>` custom elements, defined in `header.js` and `footer.js`
- Menu category filters
- Reservation form with Malaysian phone validation, email delivery via FormSubmit, detailed failure feedback, and a reservation summary
- Google Maps embed and visit FAQ
- Generated café hero photography in `public/luna-hero.png`

## Business details

The address, phone number, email, and business hours match the details supplied for Luna Café. Menu prices are example amounts in RM, and the Instagram link still needs the café’s real profile URL.

Reservation requests are sent to `leechealxin1@gmail.com` through FormSubmit, with a customer autoresponse and a redirect back to the site after submission. FormSubmit requires the recipient to click its one-time activation link before it forwards reservations. FormSubmit says it may retain submissions in its archive for 30 days; review its current [documentation](https://formsubmit.co/documentation) before launch.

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

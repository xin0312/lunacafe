const filterButtons = document.querySelectorAll('.filter');
const menuCards = document.querySelectorAll('.menu-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle('active', item === button));
    menuCards.forEach((card) => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
    });
  });
});

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
toggle.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
  toggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !expanded);
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open navigation');
}));

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = link.getAttribute('href');
    const section = target && document.querySelector(target);
    if (!section) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', target);
  });
});

const bookingForm = document.querySelector('#booking-form');
const dateField = bookingForm.elements.date;
const timeField = bookingForm.elements.time;
dateField.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function updateReservationTimes() {
  const previousTime = timeField.value;
  const selectedDate = dateField.value ? new Date(`${dateField.value}T12:00:00`) : null;
  const weekend = selectedDate && (selectedDate.getDay() === 0 || selectedDate.getDay() === 6);
  const openingHour = weekend ? 10 : 9;
  const lastReservationHour = weekend ? 21 : 20;

  timeField.replaceChildren(new Option('Choose a time', ''));
  for (let hour = openingHour; hour <= lastReservationHour; hour += 1) {
    const hour12 = hour % 12 || 12;
    const period = hour < 12 ? 'AM' : 'PM';
    const label = `${hour12}:00 ${period}`;
    timeField.add(new Option(label, label));
  }
  if ([...timeField.options].some((option) => option.value === previousTime)) {
    timeField.value = previousTime;
  }
}

dateField.addEventListener('change', updateReservationTimes);
updateReservationTimes();

const messages = {
  name: 'Please enter your name (at least 2 characters).',
  email: 'Please enter a valid email address.',
  phone: 'Enter a Malaysian phone number, for example +60 12-345 6789.',
  date: 'Please choose today or a future date.',
  time: 'Please choose a reservation time.',
  guests: 'Please select the number of guests.',
};

function validateField(field) {
  const error = field.closest('label').querySelector('.error');
  let message = '';
  if (!field.value.trim()) message = messages[field.name] || 'This field is required.';
  else if (field.name === 'name' && field.value.trim().length < 2) message = messages.name;
  else if (field.name === 'email' && field.validity.typeMismatch) message = messages.email;
  else if (field.name === 'phone' && !/^(?:60|0)\d{8,11}$/.test(field.value.replace(/\D/g, ''))) message = messages.phone;
  else if (field.name === 'date' && field.value < dateField.min) message = messages.date;
  field.classList.toggle('invalid', Boolean(message));
  field.setAttribute('aria-invalid', String(Boolean(message)));
  error.textContent = message;
  return !message;
}

bookingForm.querySelectorAll('[required]').forEach((field) => {
  field.addEventListener('blur', () => validateField(field));
  field.addEventListener('input', () => {
    if (field.classList.contains('invalid')) validateField(field);
  });
  field.addEventListener('change', () => {
    if (field.classList.contains('invalid')) validateField(field);
  });
});

bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const requiredFields = [...bookingForm.querySelectorAll('[required]')];
  const valid = requiredFields.map(validateField).every(Boolean);
  if (!valid) {
    const firstInvalid = bookingForm.querySelector('.invalid');
    firstInvalid?.focus();
    firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const submitButton = bookingForm.querySelector('[type="submit"]');
  const originalButtonMarkup = submitButton.innerHTML;
  const errorNotice = bookingForm.querySelector('.form-error');
  const success = bookingForm.querySelector('.form-success');
  const payload = Object.fromEntries(new FormData(bookingForm).entries());
  payload._subject = 'New Luna Café reservation request';

  submitButton.disabled = true;
  submitButton.textContent = 'Sending request…';
  errorNotice.hidden = true;
  success.hidden = true;

  if (window.location.protocol === 'file:') {
    errorNotice.hidden = false;
    errorNotice.textContent = 'Open this site through a web server. In this folder, run “python -m http.server 8000”, then visit http://localhost:8000.';
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonMarkup;
    return;
  }

  try {
    const response = await fetch('https://formsubmit.co/ajax/leechealxin1@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const responseText = await response.text();
    let result;
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(`Email service returned an unreadable response (${response.status}).`);
    }
    const serviceMessage = String(result.message || '');
    if (/needs activation/i.test(serviceMessage)) {
      throw new Error('FormSubmit needs activation. Check leechealxin1@gmail.com for its “Activate Form” email and click the link.');
    }
    if (!response.ok || result.success === false || result.success === 'false') {
      throw new Error(result.message || 'Reservation delivery failed.');
    }

    const readableDate = new Date(`${payload.date}T12:00:00`).toLocaleDateString('en-MY', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    success.querySelector('[data-summary="name"]').textContent = payload.name;
    success.querySelector('[data-summary="email"]').textContent = payload.email;
    success.querySelector('[data-summary="date"]').textContent = readableDate;
    success.querySelector('[data-summary="time"]').textContent = payload.time;
    success.querySelector('[data-summary="guests"]').textContent = payload.guests;
    success.querySelector('[data-summary="phone"]').textContent = payload.phone;
    success.hidden = false;
    success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    bookingForm.reset();
    dateField.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    updateReservationTimes();
    bookingForm.querySelectorAll('.error').forEach((error) => { error.textContent = ''; });
    bookingForm.querySelectorAll('.invalid').forEach((field) => {
      field.classList.remove('invalid');
      field.removeAttribute('aria-invalid');
    });
  } catch (error) {
    errorNotice.hidden = false;
    errorNotice.textContent = error.message
      ? `We couldn’t send your request: ${error.message}`
      : 'We couldn’t connect to the email service. Please check your connection and try again.';
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonMarkup;
  }
});

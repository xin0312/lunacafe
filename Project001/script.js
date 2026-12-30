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

bookingForm.addEventListener('submit', (event) => {
  const requiredFields = [...bookingForm.querySelectorAll('[required]')];
  const valid = requiredFields.map(validateField).every(Boolean);
  if (!valid) {
    event.preventDefault();
    const firstInvalid = bookingForm.querySelector('.invalid');
    firstInvalid?.focus();
    firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const payload = Object.fromEntries(new FormData(bookingForm).entries());
  try {
    sessionStorage.setItem('lunaReservationSummary', JSON.stringify(payload));
  } catch {
    // FormSubmit still receives the request if browser storage is unavailable.
  }
});

const reservationParams = new URLSearchParams(window.location.search);
if (reservationParams.get('reservation') === 'sent') {
  const success = bookingForm.querySelector('.form-success');
  let payload = {};
  try {
    payload = JSON.parse(sessionStorage.getItem('lunaReservationSummary') || '{}');
    sessionStorage.removeItem('lunaReservationSummary');
  } catch {
    // Show the generic success state even if browser storage is unavailable.
  }
  if (payload.date) {
    const readableDate = new Date(`${payload.date}T12:00:00`).toLocaleDateString('en-MY', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    success.querySelector('[data-summary="name"]').textContent = payload.name || '';
    success.querySelector('[data-summary="email"]').textContent = payload.email || '';
    success.querySelector('[data-summary="date"]').textContent = readableDate;
    success.querySelector('[data-summary="time"]').textContent = payload.time || '';
    success.querySelector('[data-summary="guests"]').textContent = payload.guests || '';
    success.querySelector('[data-summary="phone"]').textContent = payload.phone || '';
  } else {
    success.querySelector('.reservation-summary').hidden = true;
  }
  success.hidden = false;
  history.replaceState(null, '', `${window.location.pathname}#reservation`);
  success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

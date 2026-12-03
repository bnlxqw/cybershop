const faqQuestions = document.querySelectorAll('.faq-question');

faqQuestions.forEach((button) => {
  button.addEventListener('click', () => {
    const faqItem = button.closest('.faq-item');
    const answerId = button.getAttribute('aria-controls');
    const answer = document.getElementById(answerId);
    const isExpanded = button.getAttribute('aria-expanded') === 'true';

    button.setAttribute('aria-expanded', String(!isExpanded));
    answer.hidden = isExpanded;
    faqItem.classList.toggle('is-open', !isExpanded);
  });
});

const form = document.getElementById('request-form');
const nameInput = document.getElementById('name');
const contactInput = document.getElementById('contact');
const deviceSelect = document.getElementById('device');
const problemTextarea = document.getElementById('problem');
const successMessage = document.querySelector('.success-message');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function updateSelectColor() {
  const isFocused = document.activeElement === deviceSelect;
  const hasValue = deviceSelect.value !== '';
  deviceSelect.style.color = isFocused || hasValue ? '#0F172A' : '#64748B';
}

function clearFieldError(field, errorId) {
  const errorEl = document.getElementById(errorId);
  errorEl.textContent = '';
  field.style.borderColor = '#CBD5E1';
}

function setFieldError(field, errorId, message) {
  const errorEl = document.getElementById(errorId);
  errorEl.textContent = message;
  field.style.borderColor = message ? '#D92D20' : '#CBD5E1';
}

function isValidPhone(rawValue) {
  const trimmed = rawValue.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');

  if (digits.length < 7 || digits.length > 15) {
    return false;
  }

  const allowedCharsPattern = /^\+?[\d\s\-()]+$/;
  return allowedCharsPattern.test(trimmed) && (hasPlus || digits.length >= 7);
}

function validateRequiredField(field, errorId, message) {
  const value = field.value.trim();
  if (value === '') {
    setFieldError(field, errorId, message);
    return false;
  }

  clearFieldError(field, errorId);
  return true;
}

function validateContact() {
  const value = contactInput.value.trim();

  if (value === '') {
    setFieldError(contactInput, 'error-contact', 'Укажите телефон или email');
    return false;
  }

  const isEmail = emailPattern.test(value);
  const isPhone = isValidPhone(value);

  if (!isEmail && !isPhone) {
    setFieldError(contactInput, 'error-contact', 'Введите корректный телефон или email');
    return false;
  }

  clearFieldError(contactInput, 'error-contact');
  return true;
}

updateSelectColor();
deviceSelect.addEventListener('focus', updateSelectColor);
deviceSelect.addEventListener('blur', updateSelectColor);
deviceSelect.addEventListener('change', () => {
  updateSelectColor();
  clearFieldError(deviceSelect, 'error-device');
});

nameInput.addEventListener('input', () => {
  clearFieldError(nameInput, 'error-name');
});

contactInput.addEventListener('input', () => {
  clearFieldError(contactInput, 'error-contact');
});

problemTextarea.addEventListener('input', () => {
  clearFieldError(problemTextarea, 'error-problem');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const isNameValid = validateRequiredField(nameInput, 'error-name', 'Укажите имя');
  const isContactValid = validateContact();
  const isDeviceValid = validateRequiredField(deviceSelect, 'error-device', 'Выберите тип устройства');
  const isProblemValid = validateRequiredField(problemTextarea, 'error-problem', 'Опишите проблему');

  const isFormValid = isNameValid && isContactValid && isDeviceValid && isProblemValid;

  if (!isFormValid) {
    successMessage.hidden = true;
    return;
  }

  successMessage.hidden = false;
  form.reset();
  updateSelectColor();
});
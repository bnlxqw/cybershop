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
const deviceInput = document.getElementById('device');
const problemTextarea = document.getElementById('problem');
const successMessage = document.querySelector('.success-message');

const customSelect = document.getElementById('device-select');
const selectTrigger = customSelect.querySelector('.custom-select-trigger');
const selectValueEl = customSelect.querySelector('.custom-select-value');
const selectList = customSelect.querySelector('.custom-select-list');
const selectOptions = customSelect.querySelectorAll('.custom-select-option');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function updateSelectColor() {
  const isOpen = customSelect.classList.contains('is-open');
  const isFocused = document.activeElement === selectTrigger;
  const hasValue = deviceInput.value !== '';
  selectValueEl.style.color = isOpen || isFocused || hasValue ? '#0F172A' : '#64748B';
}

function toggleSelect(forceOpen) {
  const shouldOpen = typeof forceOpen === 'boolean'
    ? forceOpen
    : !customSelect.classList.contains('is-open');

  customSelect.classList.toggle('is-open', shouldOpen);
  selectTrigger.setAttribute('aria-expanded', String(shouldOpen));
  selectList.hidden = !shouldOpen;
  updateSelectColor();
}

function resetCustomSelect() {
  deviceInput.value = '';
  selectValueEl.textContent = 'Выберите тип устройства';
  selectOptions.forEach((opt) => opt.setAttribute('aria-selected', 'false'));
  toggleSelect(false);
}

function clearFieldError(field, errorId, visualTarget = field) {
  const errorEl = document.getElementById(errorId);
  errorEl.textContent = '';
  visualTarget.style.borderColor = '#CBD5E1';
}

function setFieldError(field, errorId, message, visualTarget = field) {
  const errorEl = document.getElementById(errorId);
  errorEl.textContent = message;
  visualTarget.style.borderColor = message ? '#D92D20' : '#CBD5E1';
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

function validateRequiredField(field, errorId, message, visualTarget = field) {
  const value = field.value.trim();
  if (value === '') {
    setFieldError(field, errorId, message, visualTarget);
    return false;
  }

  clearFieldError(field, errorId, visualTarget);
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

selectTrigger.addEventListener('click', () => {
  toggleSelect();
});

selectTrigger.addEventListener('focus', updateSelectColor);
selectTrigger.addEventListener('blur', updateSelectColor);

selectOptions.forEach((option) => {
  option.addEventListener('click', () => {
    deviceInput.value = option.dataset.value;
    selectValueEl.textContent = option.textContent;

    selectOptions.forEach((opt) => {
      opt.setAttribute('aria-selected', String(opt === option));
    });

    clearFieldError(deviceInput, 'error-device', selectTrigger);
    toggleSelect(false);
  });
});

document.addEventListener('click', (event) => {
  if (!customSelect.contains(event.target)) {
    toggleSelect(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleSelect(false);
  }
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
  const isDeviceValid = validateRequiredField(deviceInput, 'error-device', 'Выберите тип устройства', selectTrigger);
  const isProblemValid = validateRequiredField(problemTextarea, 'error-problem', 'Опишите проблему');

  const isFormValid = isNameValid && isContactValid && isDeviceValid && isProblemValid;

  if (!isFormValid) {
    successMessage.hidden = true;
    return;
  }

  successMessage.hidden = false;
  form.reset();
  resetCustomSelect();
});
const apiForm = document.getElementById('api-test-form');
const modeSelect = document.getElementById('api-mode');
const endpointGroup = document.getElementById('endpoint-group');
const endpointInput = document.getElementById('api-endpoint');

const apiName = document.getElementById('api-name');
const apiContact = document.getElementById('api-contact');
const apiDevice = document.getElementById('api-device');
const apiProblem = document.getElementById('api-problem');

const statusBadge = document.getElementById('api-status');
const payloadOutput = document.getElementById('api-payload-output');
const responseOutput = document.getElementById('api-response-output');
const fillSampleBtn = document.getElementById('fill-sample-btn');
const clearTestBtn = document.getElementById('clear-test-btn');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setStatus(text, variant) {
  statusBadge.textContent = text;
  statusBadge.classList.remove('is-ok', 'is-err');
  if (variant === 'ok') statusBadge.classList.add('is-ok');
  if (variant === 'err') statusBadge.classList.add('is-err');
}

function setApiError(field, errorId, message) {
  const errEl = document.getElementById(errorId);
  errEl.textContent = message;
  field.classList.toggle('is-invalid', Boolean(message));
  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
}

function isValidPhone(raw) {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return false;
  return /^\+?[\d\s\-()]+$/.test(trimmed);
}

function validateApiForm() {
  let valid = true;

  if (!apiName.value.trim()) {
    setApiError(apiName, 'api-error-name', 'Укажите имя');
    valid = false;
  } else {
    setApiError(apiName, 'api-error-name', '');
  }

  const contactVal = apiContact.value.trim();
  if (!contactVal) {
    setApiError(apiContact, 'api-error-contact', 'Укажите телефон или email');
    valid = false;
  } else if (!emailRegex.test(contactVal) && !isValidPhone(contactVal)) {
    setApiError(apiContact, 'api-error-contact', 'Введите корректный телефон или email');
    valid = false;
  } else {
    setApiError(apiContact, 'api-error-contact', '');
  }

  if (!apiDevice.value) {
    setApiError(apiDevice, 'api-error-device', 'Выберите тип устройства');
    valid = false;
  } else {
    setApiError(apiDevice, 'api-error-device', '');
  }

  if (!apiProblem.value.trim()) {
    setApiError(apiProblem, 'api-error-problem', 'Опишите проблему');
    valid = false;
  } else {
    setApiError(apiProblem, 'api-error-problem', '');
  }

  return valid;
}

modeSelect.addEventListener('change', () => {
  endpointGroup.hidden = modeSelect.value !== 'fetch';
});

fillSampleBtn.addEventListener('click', () => {
  apiName.value = 'Тест Клиент';
  apiContact.value = 'test@example.com';
  apiDevice.value = 'laptop';
  apiProblem.value = 'Ноутбук греется и шумит под нагрузкой (тестовый сценарий)';
  validateApiForm();
});

clearTestBtn.addEventListener('click', () => {
  apiForm.reset();
  endpointGroup.hidden = modeSelect.value !== 'fetch';
  ['api-name', 'api-contact', 'api-device', 'api-problem'].forEach((id, idx) => {
    const errIds = ['api-error-name', 'api-error-contact', 'api-error-device', 'api-error-problem'];
    setApiError(document.getElementById(id), errIds[idx], '');
  });
  setStatus('Ожидание запроса', '');
  payloadOutput.textContent = '{}';
  responseOutput.textContent = 'Запрос ещё не выполнялся.';
});

[apiName, apiContact, apiDevice, apiProblem].forEach((el) => {
  el.addEventListener('input', () => validateApiForm());
  el.addEventListener('change', () => validateApiForm());
});

apiForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!validateApiForm()) {
    setStatus('Ошибка валидации формы', 'err');
    return;
  }

  const payload = {
    name: apiName.value.trim(),
    contact: apiContact.value.trim(),
    device: apiDevice.value,
    problem: apiProblem.value.trim(),
    lang: document.documentElement.lang || 'ru',
    timestamp: new Date().toISOString(),
  };

  payloadOutput.textContent = JSON.stringify(payload, null, 2);

  if (modeSelect.value === 'mock') {
    setStatus('Mock 200 OK (локально)', 'ok');
    responseOutput.textContent = JSON.stringify(
      {
        mode: 'local-mock',
        status: 200,
        ok: true,
        message: 'Локальная симуляция успешна. Внешний запрос не отправлялся.',
        receivedPayload: payload,
      },
      null,
      2
    );
    return;
  }

  const url = endpointInput.value.trim();
  if (!url) {
    setStatus('Укажите тестовый URL', 'err');
    responseOutput.textContent = 'Введите URL тестового endpoint для выполнения fetch POST.';
    return;
  }

  setStatus('Отправка...', '');
  const startedAt = performance.now();

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const elapsedMs = Math.round(performance.now() - startedAt);
    const rawText = await res.text();

    let parsedBody = rawText;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
    }

    setStatus(`HTTP ${res.status} (${elapsedMs} ms)`, res.ok ? 'ok' : 'err');
    responseOutput.textContent = JSON.stringify(
      {
        status: res.status,
        statusText: res.statusText,
        durationMs: elapsedMs,
        body: parsedBody,
      },
      null,
      2
    );
  } catch (err) {
    const elapsedMs = Math.round(performance.now() - startedAt);
    setStatus('Ошибка сети / запроса', 'err');
    responseOutput.textContent = JSON.stringify(
      {
        durationMs: elapsedMs,
        error: err instanceof Error ? err.message : String(err),
      },
      null,
      2
    );
  }
});
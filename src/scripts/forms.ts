// Envío de los formularios por fetch (con fallback sin JS: el <form> hace POST normal al endpoint).
// Un único módulo para todos los formularios; se engancha en cada navegación (ClientRouter) sin duplicar listeners.
const MAX_CV_BYTES = 5 * 1024 * 1024; // el servidor es quien manda (MAX_CV_MB); esto solo evita subir de más

const MSG = {
  enviando: 'Enviando…',
  ok: 'Consulta enviada con éxito.',
  generico: 'No pudimos enviar el mensaje. Probá de nuevo en unos minutos.',
  red: 'No hay conexión con el servidor. Revisá tu internet y probá de nuevo.',
  cvGrande: 'El archivo supera los 5 MB.',
} as const;

function setStatus(form: HTMLFormElement, text: string, kind: 'info' | 'error' | 'ok' | '') {
  const el = form.querySelector<HTMLElement>('[data-status]');
  if (!el) return;
  el.textContent = text;
  el.dataset.kind = kind;
}

function resetFileLabels(form: HTMLFormElement) {
  form.querySelectorAll<HTMLElement>('.field__text').forEach((t) => (t.textContent = t.dataset.placeholder ?? ''));
}

function bind(form: HTMLFormElement) {
  if (form.dataset.bound) return;
  form.dataset.bound = '1';

  // Campo de archivo: muestra el nombre elegido
  form.querySelectorAll<HTMLInputElement>('.field__file').forEach((input) => {
    input.addEventListener('change', () => {
      const text = input.closest('.field')?.querySelector<HTMLElement>('.field__text');
      if (text) text.textContent = input.files?.[0]?.name ?? text.dataset.placeholder ?? '';
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.sending) return;

    const file = form.querySelector<HTMLInputElement>('input[type=file]')?.files?.[0];
    if (file && file.size > MAX_CV_BYTES) return setStatus(form, MSG.cvGrande, 'error');

    const btn = form.querySelector<HTMLButtonElement>('.form__submit');
    const label = btn?.textContent ?? 'Enviar';
    form.dataset.sending = '1';
    form.setAttribute('aria-busy', 'true');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Enviando…';
    }
    setStatus(form, MSG.enviando, 'info');

    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; fields?: Record<string, string> } | null;
      if (res.ok && data?.ok) {
        form.reset();
        resetFileLabels(form);
        setStatus(form, MSG.ok, 'ok');
        const dlg = document.getElementById(form.dataset.okDialog ?? '') as HTMLDialogElement | null;
        if (dlg && !dlg.open) dlg.showModal();
      } else {
        const first = data?.fields ? Object.values(data.fields)[0] : undefined;
        setStatus(form, first || data?.error || MSG.generico, 'error');
      }
    } catch {
      setStatus(form, MSG.red, 'error');
    } finally {
      delete form.dataset.sending;
      form.removeAttribute('aria-busy');
      if (btn) {
        btn.disabled = false;
        btn.textContent = label;
      }
    }
  });
}

document.addEventListener('astro:page-load', () => {
  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach(bind);
});

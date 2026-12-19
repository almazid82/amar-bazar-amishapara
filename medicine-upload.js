const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function isMedicineFile(file) {
  if (!file || file.size <= 0 || file.size > MAX_FILE_BYTES) return false;
  return file.type.startsWith('image/') || file.type === 'application/pdf' ||
    (!file.type && /\.(pdf|jpe?g|png|webp|gif|heic|heif|avif)$/i.test(file.name));
}

export function buildMedicineMessage({ locale, name, strength, quantity, unit, requestType, note, hasFile, directChat = false }) {
  const bn = locale === 'bn';
  const amount = Number(quantity).toLocaleString(bn ? 'bn-BD' : 'en-BD', { useGrouping: false });
  return (bn ? [
    'আমার বাজার মেডিসিন — ওষুধের অনুরোধ',
    name ? `ওষুধ: ${name}` : hasFile ? 'ছবি/প্রেসক্রিপশন দেখে ওষুধটি যাচাই করে জানাবেন।' : 'ওষুধ অর্ডার করতে সাহায্য চাই।',
    hasFile ? (directChat ? 'ছবি/ডকুমেন্টটি এই চ্যাটে যুক্ত করে পাঠাব।' : 'অনুরোধের সঙ্গে ছবি/ডকুমেন্ট যুক্ত করছি।') : '',
    strength ? `শক্তি / ধরন: ${strength}` : '',
    `পরিমাণ: ${amount} ${unit}`,
    requestType ? `অনুরোধের ধরন: ${requestType}` : '',
    note ? `অতিরিক্ত তথ্য: ${note}` : '',
    'ফার্মাসিস্ট সঠিক ওষুধ ও প্রেসক্রিপশন যাচাই করে মজুত ও দাম জানাবেন। এটি অর্ডারের অনুরোধ; এখনো নিশ্চিত অর্ডার নয়।',
  ] : [
    'Amar Bazar Medicine — Medicine request',
    name ? `Medicine: ${name}` : hasFile ? 'Please check the medicine shown in the photo/prescription.' : 'I would like help ordering medicine.',
    hasFile ? (directChat ? 'I will attach the photo/document in this chat.' : 'I am attaching the photo/document to this request.') : '',
    strength ? `Strength / variant: ${strength}` : '',
    `Quantity: ${amount} ${unit}`,
    requestType ? `Request type: ${requestType}` : '',
    note ? `Additional information: ${note}` : '',
    'Please have a pharmacist check the exact medicine and prescription, then confirm stock and price. This is a request, not a confirmed order.',
  ]).filter(Boolean).join('\n');
}

export function initMedicineUpload({ t, language, buildUrl, businessNumber }) {
  const el = id => document.getElementById(id);
  const gallery = el('medicinePhoto'), camera = el('medicineCamera');
  const preview = el('medicinePhotoPreview'), share = el('sendMedicinePhoto');
  const chat = el('openMedicineChat'), status = el('medicinePhotoStatus');
  const messageBox = el('medicineMessagePreview'), copy = el('copyMedicineMessage');
  const remove = el('removeMedicinePhoto');
  let file = null, objectUrl = '', busy = false, statusKey = '';

  const quantityValid = () => {
    const quantity = Number(el('medicineQuantity').value);
    return Number.isSafeInteger(quantity) && quantity > 0;
  };
  function message(directChat = false) {
    return buildMedicineMessage({
      locale: language(), name: el('medicineName').value.trim(),
      strength: el('medicineStrength').value.trim(), quantity: el('medicineQuantity').value,
      unit: t(el('medicineUnit').value), requestType: t(el('medicineType').value),
      note: el('medicineRequestNote').value.trim(), hasFile: Boolean(file), directChat,
    });
  }
  function setStatus(key) { statusKey = key; status.textContent = t(key); }
  function refresh() {
    share.disabled = busy || !file;
    remove.disabled = busy;
    gallery.disabled = camera.disabled = busy;
    remove.hidden = !file;
    preview.hidden = !file;
    if (file) {
      el('medicineFileName').textContent = file.name;
      el('medicineFileType').textContent = t(/\.pdf$/i.test(file.name) || file.type === 'application/pdf' ? 'Selected PDF document' : 'Selected medicine or prescription photo');
      const image = el('medicineSelectedImage');
      if (image) image.alt = t('Selected medicine or prescription photo');
    }
    messageBox.value = quantityValid() ? message(true) : t('Enter a whole-number quantity of at least 1.');
    copy.disabled = !quantityValid();
    chat.removeAttribute('href');
    if (quantityValid()) {
      try { chat.href = buildUrl(businessNumber, message(true)); } catch { /* Keep the message available for manual copying. */ }
    }
    chat.setAttribute('aria-disabled', String(!chat.hasAttribute('href')));
    if (statusKey) status.textContent = t(statusKey);
  }
  function clearFile() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = '';
    file = null;
    gallery.value = camera.value = '';
    el('medicineFileImage').replaceChildren();
  }
  function choose(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    clearFile();
    if (!isMedicineFile(selected)) {
      setStatus('Choose a non-empty image or PDF up to 10 MB.');
      refresh();
      return;
    }
    file = selected;
    if (file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|heic|heif|avif)$/i.test(file.name)) {
      const image = document.createElement('img');
      image.id = 'medicineSelectedImage';
      image.alt = t('Selected medicine or prescription photo');
      objectUrl = URL.createObjectURL(file);
      image.src = objectUrl;
      image.addEventListener('error', () => image.remove());
      el('medicineFileImage').append(image);
    }
    setStatus('File ready. Choose WhatsApp when sharing, then select Amar Bazar at 01884-989479.');
    refresh();
  }
  gallery.addEventListener('change', choose);
  camera.addEventListener('change', choose);
  remove.addEventListener('click', () => { clearFile(); setStatus('File removed. Choose another photo or document.'); refresh(); });
  share.addEventListener('click', async () => {
    if (busy || !file) return;
    if (!quantityValid()) { setStatus('Enter a whole-number quantity of at least 1.'); el('medicineQuantity').focus(); return; }
    const payload = { files: [file], text: message(), title: language() === 'bn' ? 'আমার বাজার মেডিসিন' : 'Amar Bazar Medicine' };
    try {
      if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
        setStatus('This browser cannot share files. Open Amar Bazar chat below, attach the selected file there and press Send.');
        return;
      }
      busy = true;
      refresh();
      setStatus('Choose WhatsApp, then Amar Bazar at 01884-989479. Review the attachment and message before sending.');
      await navigator.share(payload);
      setStatus('The share menu has closed. Amar Bazar receives your request only after you press Send in WhatsApp.');
    } catch (error) {
      setStatus(error.name === 'AbortError' ? 'Sharing cancelled. Your selected file is still here.' : 'File sharing did not complete. Open Amar Bazar chat below and attach the file there.');
    } finally { busy = false; refresh(); }
  });
  chat.addEventListener('click', event => {
    if (!quantityValid() || !chat.hasAttribute('href')) {
      event.preventDefault();
      setStatus(quantityValid() ? 'The WhatsApp link could not be prepared. Call 01884-989479 for help.' : 'Enter a whole-number quantity of at least 1.');
      return;
    }
    setStatus(file ? 'The chat link includes your message only. Attach your selected photo/PDF in WhatsApp and press Send.' : 'Review the medicine request in WhatsApp and press Send.');
  });
  copy.addEventListener('click', async () => {
    if (!quantityValid()) return;
    try { await navigator.clipboard.writeText(messageBox.value); setStatus('Message copied. Paste it in the Amar Bazar chat if WhatsApp did not include it with your file.'); }
    catch { messageBox.focus(); messageBox.select(); setStatus('Select and copy this message, then paste it in the Amar Bazar chat.'); }
  });
  el('medicineRequestForm').addEventListener('input', refresh);
  el('medicineRequestForm').addEventListener('change', refresh);
  el('medicineRequestForm').addEventListener('reset', () => setTimeout(refresh, 0));
  window.addEventListener('amar-language-change', refresh);
  refresh();
  return { refresh };
}

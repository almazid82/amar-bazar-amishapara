import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isMedicineFile, buildMedicineMessage, initMedicineUpload } from '../medicine-upload.js';
import { buildWhatsAppOrderUrl } from '../whatsapp-order.js';

class Element {
  constructor() { this.value = ''; this.textContent = ''; this.listeners = {}; this.attrs = {}; this.children = []; }
  addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
  async fire(type) {
    const event = { target: this, prevented: false, preventDefault() { this.prevented = true; } };
    await Promise.all((this.listeners[type] || []).map(fn => fn(event)));
    return event;
  }
  set href(value) { this.attrs.href = value; }
  get href() { return this.attrs.href; }
  hasAttribute(name) { return name in this.attrs; }
  setAttribute(name, value) { this.attrs[name] = value; }
  removeAttribute(name) { delete this.attrs[name]; }
  replaceChildren(...children) { this.children = children; }
  append(child) { this.children.push(child); }
  focus() { this.focused = true; }
  select() { this.selected = true; }
}

function setup(shareApi = {}) {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(match => [match[1], new Element()]));
  const window = new Element();
  globalThis.document = { getElementById: id => elements[id], createElement: () => new Element() };
  globalThis.window = window;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: shareApi });
  elements.medicineQuantity.value = '2';
  elements.medicineUnit.value = 'strip / leaf';
  elements.medicineType.value = 'Prescription medicine';
  let locale = 'en';
  const bn = { 'strip / leaf': 'পাতা / স্ট্রিপ', 'Prescription medicine': 'প্রেসক্রিপশনের ওষুধ' };
  initMedicineUpload({ language: () => locale, t: key => locale === 'bn' ? bn[key] || key : key, buildUrl: buildWhatsAppOrderUrl, businessNumber: '8801884989479' });
  return { elements, window, language: value => { locale = value; }, async select(file, source = 'medicinePhoto') {
    elements[source].files = [file]; await elements[source].fire('change');
  } };
}
const photo = () => new File(['sample'], 'sample-photo.png', { type: 'image/png' });

test('accepts photos and PDFs, including a PDF with missing MIME; rejects empty, oversized and non-media files', () => {
  assert.equal(isMedicineFile(photo()), true);
  assert.equal(isMedicineFile(new File(['sample'], 'prescription.pdf', { type: 'application/pdf' })), true);
  assert.equal(isMedicineFile(new File(['sample'], 'prescription.pdf')), true);
  assert.equal(isMedicineFile(new File([], 'empty.jpg', { type: 'image/jpeg' })), false);
  assert.equal(isMedicineFile({ name: 'large.jpg', type: 'image/jpeg', size: 10 * 1024 * 1024 + 1 }), false);
  assert.equal(isMedicineFile(new File(['sample'], 'wrong.txt', { type: 'text/plain' })), false);
});

test('the camera selection replaces the gallery file, and sharing includes the correct file and current-language details', async () => {
  const sent = [];
  const ui = setup({ canShare: () => true, share: async data => sent.push(data) });
  await ui.select(photo());
  const cameraFile = new File(['camera'], 'camera.jpg', { type: 'image/jpeg' });
  await ui.select(cameraFile, 'medicineCamera');
  ui.elements.medicineName.value = 'Requested medicine';
  ui.elements.medicineRequestNote.value = 'Confirm stock';
  await ui.elements.sendMedicinePhoto.fire('click');
  assert.equal(sent[0].files[0], cameraFile);
  assert.match(sent[0].text, /Quantity: 2 strip \/ leaf/);
  assert.match(sent[0].text, /Confirm stock/);
  ui.language('bn');
  await ui.window.fire('amar-language-change');
  await ui.elements.sendMedicinePhoto.fire('click');
  assert.match(sent[1].text, /পরিমাণ: ২ পাতা \/ স্ট্রিপ/);
  assert.match(sent[1].text, /অনুরোধের ধরন: প্রেসক্রিপশনের ওষুধ/);
  const chat = new URL(ui.elements.openMedicineChat.href);
  assert.equal(chat.pathname, '/8801884989479');
  assert.match(chat.searchParams.get('text'), /চ্যাটে যুক্ত করে পাঠাব/);
});

test('unsupported file sharing preserves the file and gives an actionable direct-chat fallback', async () => {
  const ui = setup();
  await ui.select(photo());
  await ui.elements.sendMedicinePhoto.fire('click');
  assert.match(ui.elements.medicinePhotoStatus.textContent, /cannot share files/);
  assert.equal(ui.elements.medicinePhotoPreview.hidden, false);
  assert.ok(ui.elements.openMedicineChat.href.startsWith('https://wa.me/8801884989479?text='));
});

test('cancelling the share sheet preserves the file and never reports a sent order', async () => {
  const ui = setup({ canShare: () => true, share: async () => { throw new DOMException('cancelled', 'AbortError'); } });
  await ui.select(photo());
  await ui.elements.sendMedicinePhoto.fire('click');
  assert.match(ui.elements.medicinePhotoStatus.textContent, /Sharing cancelled/);
  assert.equal(ui.elements.sendMedicinePhoto.disabled, false);
});

test('removing or rejecting a file cannot resend the old gallery/camera selection', async () => {
  let calls = 0;
  const ui = setup({ canShare: () => true, share: async () => calls++ });
  await ui.select(photo());
  await ui.elements.removeMedicinePhoto.fire('click');
  await ui.elements.sendMedicinePhoto.fire('click');
  assert.equal(calls, 0);
  assert.equal(ui.elements.medicinePhotoPreview.hidden, true);
  await ui.select(photo(), 'medicineCamera');
  await ui.select(new File(['wrong'], 'wrong.txt', { type: 'text/plain' }));
  await ui.elements.sendMedicinePhoto.fire('click');
  assert.equal(calls, 0);
  assert.equal(ui.elements.sendMedicinePhoto.disabled, true);
});

test('invalid quantity blocks both sharing and the direct-chat link', async () => {
  let calls = 0;
  const ui = setup({ canShare: () => true, share: async () => calls++ });
  await ui.select(photo());
  for (const quantity of ['0', '-1', '1.5', '']) {
    ui.elements.medicineQuantity.value = quantity;
    await ui.elements.medicineRequestForm.fire('input');
    await ui.elements.sendMedicinePhoto.fire('click');
    assert.equal((await ui.elements.openMedicineChat.fire('click')).prevented, true);
  }
  assert.equal(calls, 0);
});

test('a filled Bengali request fits the WhatsApp link limit without dropping customer details', () => {
  const note = 'ন'.repeat(180);
  const message = buildMedicineMessage({ locale: 'bn', name: 'ন'.repeat(120), strength: 'শ'.repeat(80), note, quantity: 50, unit: 'ট্যাবলেট / ক্যাপসুল', requestType: 'প্রেসক্রিপশনের ওষুধ', hasFile: true, directChat: true });
  const url = buildWhatsAppOrderUrl('8801884989479', message);
  assert.equal(new URL(url).searchParams.get('text'), message);
  assert.ok(message.includes(note));
});

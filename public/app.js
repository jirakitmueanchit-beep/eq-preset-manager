const API_URL = '/api/presets';

const form = document.getElementById('preset-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const statusMsg = document.getElementById('status-msg');
const tbody = document.getElementById('preset-tbody');

const idInput = document.getElementById('preset-id');
const nameInput = document.getElementById('name');
const filterTypeInput = document.getElementById('filter_type');
const freqInput = document.getElementById('center_freq_hz');
const gainInput = document.getElementById('gain_db');
const qInput = document.getElementById('q_factor');

function setStatus(message, isError = false) {
  statusMsg.textContent = message;
  statusMsg.style.color = isError ? '#b91c1c' : '#0f766e';
}

function resetForm() {
  idInput.value = '';
  form.reset();
  formTitle.textContent = 'เพิ่มพรีเซ็ตใหม่';
  submitBtn.textContent = 'บันทึกพรีเซ็ต';
  cancelBtn.classList.add('hidden');
}

async function fetchPresets() {
  const res = await fetch(API_URL);
  if (!res.ok) {
    setStatus('ไม่สามารถโหลดข้อมูลพรีเซ็ตได้', true);
    return;
  }
  const items = await res.json();
  renderRows(items);
}

function renderRows(items) {
  tbody.innerHTML = '';
  for (const item of items) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.id}</td>
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.filter_type)}</td>
      <td>${item.center_freq_hz}</td>
      <td>${item.gain_db}</td>
      <td>${item.q_factor}</td>
      <td>
        <div class="row-actions">
          <button type="button" onclick="startEdit(${item.id})">แก้ไข</button>
          <button type="button" class="danger" onclick="deletePreset(${item.id})">ลบ</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

window.startEdit = async function (id) {
  const res = await fetch(`${API_URL}/${id}`);
  if (!res.ok) {
    setStatus('ไม่พบข้อมูลพรีเซ็ตที่ต้องการแก้ไข', true);
    return;
  }
  const item = await res.json();
  idInput.value = item.id;
  nameInput.value = item.name;
  filterTypeInput.value = item.filter_type;
  freqInput.value = item.center_freq_hz;
  gainInput.value = item.gain_db;
  qInput.value = item.q_factor;

  formTitle.textContent = `แก้ไขพรีเซ็ต #${item.id}`;
  submitBtn.textContent = 'อัปเดตพรีเซ็ต';
  cancelBtn.classList.remove('hidden');
};

window.deletePreset = async function (id) {
  const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    setStatus('ลบข้อมูลไม่สำเร็จ', true);
    return;
  }
  setStatus(`ลบพรีเซ็ต #${id} เรียบร้อยแล้ว`);
  await fetchPresets();
};

cancelBtn.addEventListener('click', resetForm);

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    name: nameInput.value,
    filter_type: filterTypeInput.value,
    center_freq_hz: Number(freqInput.value),
    gain_db: Number(gainInput.value),
    q_factor: Number(qInput.value)
  };

  const editingId = idInput.value;
  const url = editingId ? `${API_URL}/${editingId}` : API_URL;
  const method = editingId ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    setStatus(errData.error || 'บันทึกข้อมูลไม่สำเร็จ', true);
    return;
  }

  setStatus(editingId ? `อัปเดตพรีเซ็ต #${editingId} สำเร็จ` : 'เพิ่มพรีเซ็ตใหม่สำเร็จ');
  resetForm();
  await fetchPresets();
});

fetchPresets();

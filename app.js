const STORAGE_KEY = "mednotes.appointments.v1";

const form = document.getElementById("appointment-form");
const listBody = document.getElementById("appointments");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search");
const stats = document.getElementById("stats");

let appointments = loadAppointments();

function loadAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAppointments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function formatDate(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = appointments.filter((item) => {
    const haystack = `${item.patient} ${item.doctor} ${item.type} ${item.note}`.toLowerCase();
    return haystack.includes(q);
  });

  listBody.innerHTML = "";
  filtered
    .sort((a, b) => new Date(a.datetime) - new Date(b.datetime))
    .forEach((item) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${escapeHtml(item.patient)}</td>
        <td>${escapeHtml(item.doctor)}</td>
        <td>${formatDate(item.datetime)}</td>
        <td>${escapeHtml(item.type)}</td>
        <td>${escapeHtml(item.note || "—")}</td>
        <td><button class="delete-btn" data-id="${item.id}">Удалить</button></td>
      `;
      listBody.appendChild(row);
    });

  emptyState.style.display = filtered.length ? "none" : "block";
  stats.textContent = `Всего: ${appointments.length}. Показано: ${filtered.length}.`;
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const appointment = {
    id: crypto.randomUUID(),
    patient: String(data.get("patient") || "").trim(),
    doctor: String(data.get("doctor") || "").trim(),
    datetime: String(data.get("datetime") || "").trim(),
    type: String(data.get("type") || "").trim(),
    note: String(data.get("note") || "").trim()
  };

  appointments.push(appointment);
  saveAppointments();
  form.reset();
  render();
});

listBody.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const id = target.dataset.id;
  if (!id) return;

  appointments = appointments.filter((item) => item.id !== id);
  saveAppointments();
  render();
});

searchInput.addEventListener("input", render);
render();

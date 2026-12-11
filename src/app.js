import {
  addStudent,
  deleteStudent,
  filterStudents,
  getStudentInitials,
} from "./student-utils.js";

const STORAGE_KEY = "student-hub-roster-v1";
const NAME_ERROR_ID = "name-error";
const ROLL_ERROR_ID = "roll-error";

const form = document.querySelector("#student-form");
const nameInput = document.querySelector("#student-name");
const rollInput = document.querySelector("#roll-number");
const searchInput = document.querySelector("#student-search");
const rows = document.querySelector("#student-rows");
const tableContainer = document.querySelector("#table-container");
const emptyState = document.querySelector("#empty-state");
const emptyHeading = document.querySelector("#empty-heading");
const emptyCopy = document.querySelector("#empty-copy");
const totalCount = document.querySelector("#total-count");
const sidebarCount = document.querySelector("#sidebar-count");
const tableCount = document.querySelector("#table-count");
const showingCount = document.querySelector("#showing-count");
const saveState = document.querySelector("#save-state");
const saveDetail = document.querySelector("#save-detail");
const toast = document.querySelector("#toast");
const toastMessage = document.querySelector("#toast-message");
const formPanel = document.querySelector(".form-panel");

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const storageReady = isStorageAvailable();
let students = storageReady ? readSavedStudents() : [];
let toastTimer;

setStorageStatus(storageReady);
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const result = addStudent(students, {
    name: nameInput.value,
    rollNumber: rollInput.value,
  });

  setFieldError(nameInput, NAME_ERROR_ID, result.errors.name);
  setFieldError(rollInput, ROLL_ERROR_ID, result.errors.rollNumber);

  if (!result.ok) {
    if (result.errors.name) nameInput.focus();
    else rollInput.focus();
    return;
  }

  students = result.students;
  const saved = persistStudents();
  form.reset();
  clearFieldError(nameInput, NAME_ERROR_ID);
  clearFieldError(rollInput, ROLL_ERROR_ID);
  render();
  nameInput.focus();
  showToast(
    saved
      ? `${result.student.name} was added to your roster.`
      : `${result.student.name} was added, but could not be saved in this browser.`,
  );
});

nameInput.addEventListener("input", () => clearFieldError(nameInput, NAME_ERROR_ID));
rollInput.addEventListener("input", () => clearFieldError(rollInput, ROLL_ERROR_ID));
searchInput.addEventListener("input", render);

document.querySelector("#focus-add-button").addEventListener("click", () => {
  formPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  nameInput.focus({ preventScroll: true });
});

function render() {
  const visibleStudents = filterStudents(students, searchInput.value);
  const total = students.length;

  totalCount.textContent = String(total);
  sidebarCount.textContent = String(total);
  tableCount.textContent = String(total);
  showingCount.textContent = searchInput.value.trim()
    ? `Showing ${visibleStudents.length} of ${total}`
    : `Showing ${total} ${total === 1 ? "student" : "students"}`;

  rows.replaceChildren();
  visibleStudents.forEach((student, index) => rows.append(createStudentRow(student, index)));

  const hasVisibleStudents = visibleStudents.length > 0;
  tableContainer.hidden = !hasVisibleStudents;
  emptyState.classList.toggle("is-visible", !hasVisibleStudents);

  if (total === 0) {
    emptyHeading.textContent = "No students yet";
    emptyCopy.textContent = "Add your first student with the form to get started.";
  } else if (!hasVisibleStudents) {
    emptyHeading.textContent = "No matches found";
    emptyCopy.textContent = "No students match that search. Try a different name or roll number.";
  }
}

function createStudentRow(student, index) {
  const row = document.createElement("tr");

  const nameCell = document.createElement("td");
  const studentCell = document.createElement("div");
  studentCell.className = "student-cell";

  const avatar = document.createElement("span");
  avatar.className = `student-avatar avatar-${index % 5}`;
  avatar.textContent = getStudentInitials(student.name);
  avatar.setAttribute("aria-hidden", "true");

  const nameStack = document.createElement("span");
  const name = document.createElement("span");
  name.className = "student-name";
  name.textContent = student.name;
  const caption = document.createElement("span");
  caption.className = "student-caption";
  caption.textContent = "Student";
  nameStack.append(name, caption);
  studentCell.append(avatar, nameStack);
  nameCell.append(studentCell);

  const rollCell = document.createElement("td");
  const rollBadge = document.createElement("span");
  rollBadge.className = "roll-badge";
  rollBadge.textContent = student.rollNumber;
  rollCell.append(rollBadge);

  const dateCell = document.createElement("td");
  dateCell.className = "date-cell";
  dateCell.textContent = formatDate(student.createdAt);

  const actionCell = document.createElement("td");
  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", `Delete ${student.name}, roll number ${student.rollNumber}`);
  deleteButton.innerHTML = `
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3.5 5h11m-9.5 0 .6 9.1A1 1 0 0 0 6.6 15h4.8a1 1 0 0 0 1-.9L13 5M7 5V3.8a.8.8 0 0 1 .8-.8h2.4a.8.8 0 0 1 .8.8V5m-3 2.5v5m2-5v5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <span>Delete</span>`;
  deleteButton.addEventListener("click", () => removeStudent(student.id));
  actionCell.append(deleteButton);

  row.append(nameCell, rollCell, dateCell, actionCell);
  return row;
}

function removeStudent(id) {
  const removedStudent = students.find((student) => student.id === id);
  const nextStudents = deleteStudent(students, id);
  if (nextStudents.length === students.length) return;

  students = nextStudents;
  const saved = persistStudents();
  render();
  showToast(
    saved
      ? `${removedStudent.name} was removed from your roster.`
      : `${removedStudent.name} was removed, but the change could not be saved.`,
  );
}

function setFieldError(input, errorId, message) {
  const errorElement = document.getElementById(errorId);
  errorElement.textContent = message;
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function clearFieldError(input, errorId) {
  setFieldError(input, errorId, "");
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function showToast(message) {
  toastMessage.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function setStorageStatus(isAvailable) {
  if (isAvailable) {
    saveState.textContent = "Saved on this device";
    saveDetail.textContent = "Changes stay in your browser";
  } else {
    saveState.textContent = "Browser storage unavailable";
    saveDetail.textContent = "Changes may not persist after refresh";
  }
}

function isStorageAvailable() {
  try {
    const storage = window.localStorage;
    const testKey = `${STORAGE_KEY}-test`;
    storage.setItem(testKey, "available");
    storage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function readSavedStudents() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    const seenRollNumbers = new Set();
    return parsed
      .filter((item) => {
        if (
          !item ||
          typeof item.id !== "string" ||
          typeof item.name !== "string" ||
          typeof item.rollNumber !== "string"
        ) {
          return false;
        }

        const name = item.name.trim();
        const rollNumber = item.rollNumber.trim();
        const normalizedRollNumber = rollNumber.toLowerCase();
        if (!name || !rollNumber || seenRollNumbers.has(normalizedRollNumber)) return false;
        seenRollNumbers.add(normalizedRollNumber);
        return true;
      })
      .map((item) => ({
        id: item.id,
        name: item.name.trim().slice(0, 80),
        rollNumber: item.rollNumber.trim().slice(0, 30),
        createdAt: typeof item.createdAt === "string" ? item.createdAt : "",
      }));
  } catch {
    return [];
  }
}

function persistStudents() {
  if (!storageReady) return false;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    setStorageStatus(true);
    return true;
  } catch {
    setStorageStatus(false);
    return false;
  }
}

export const MAX_NAME_LENGTH = 80;
export const MAX_ROLL_NUMBER_LENGTH = 30;

/**
 * Validate and normalize values from the add-student form.
 * Roll numbers are treated as unique without regard to case or surrounding spaces.
 */
export function validateStudentInput(input = {}, existingStudents = []) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const rollNumber = typeof input.rollNumber === "string" ? input.rollNumber.trim() : "";
  const errors = { name: "", rollNumber: "" };

  if (!name) {
    errors.name = "Enter the student's name.";
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!rollNumber) {
    errors.rollNumber = "Enter a roll number.";
  } else if (rollNumber.length > MAX_ROLL_NUMBER_LENGTH) {
    errors.rollNumber = `Roll number must be ${MAX_ROLL_NUMBER_LENGTH} characters or fewer.`;
  } else if (
    existingStudents.some(
      (student) =>
        typeof student?.rollNumber === "string" &&
        student.rollNumber.trim().toLowerCase() === rollNumber.toLowerCase(),
    )
  ) {
    errors.rollNumber = "That roll number is already in use.";
  }

  const isValid = !errors.name && !errors.rollNumber;
  return {
    isValid,
    errors,
    student: isValid ? { name, rollNumber } : null,
  };
}

/** Add a student without mutating the existing roster. */
export function addStudent(students, input, options = {}) {
  const roster = Array.isArray(students) ? students : [];
  const validation = validateStudentInput(input, roster);

  if (!validation.isValid) {
    return { ok: false, errors: validation.errors, students: roster };
  }

  const id = options.id ?? makeId();
  const createdAt = options.createdAt ?? new Date().toISOString();
  const student = {
    id: String(id),
    ...validation.student,
    createdAt: String(createdAt),
  };

  return {
    ok: true,
    student,
    students: [...roster, student],
  };
}

/** Return a roster without the record matching id. */
export function deleteStudent(students, id) {
  if (!Array.isArray(students)) return [];
  return students.filter((student) => student?.id !== id);
}

/** Search names and roll numbers, ignoring letter case and surrounding whitespace. */
export function filterStudents(students, query = "") {
  if (!Array.isArray(students)) return [];
  const term = String(query).trim().toLowerCase();
  if (!term) return [...students];

  return students.filter((student) => {
    const name = typeof student?.name === "string" ? student.name : "";
    const rollNumber = typeof student?.rollNumber === "string" ? student.rollNumber : "";
    return `${name} ${rollNumber}`.toLowerCase().includes(term);
  });
}

/** Produce a short, display-friendly avatar label from a student's name. */
export function getStudentInitials(name = "") {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `student-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

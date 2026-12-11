import test from "node:test";
import assert from "node:assert/strict";
import {
  addStudent,
  deleteStudent,
  filterStudents,
  getStudentInitials,
  MAX_NAME_LENGTH,
  MAX_ROLL_NUMBER_LENGTH,
  validateStudentInput,
} from "../src/student-utils.js";

const roster = [
  { id: "1", name: "Ayesha Khan", rollNumber: "2026-014", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "2", name: "Bilal Ahmed", rollNumber: "2026-015", createdAt: "2026-01-02T00:00:00.000Z" },
];

test("adds a trimmed student record without mutating the original roster", () => {
  const result = addStudent(roster, { name: "  Sana Ali  ", rollNumber: "  2026-016  " }, {
    id: "3",
    createdAt: "2026-02-01T09:00:00.000Z",
  });

  assert.equal(result.ok, true);
  assert.deepEqual(result.student, {
    id: "3",
    name: "Sana Ali",
    rollNumber: "2026-016",
    createdAt: "2026-02-01T09:00:00.000Z",
  });
  assert.equal(result.students.length, 3);
  assert.equal(roster.length, 2);
});

test("requires both a name and a roll number", () => {
  const result = addStudent(roster, { name: "   ", rollNumber: "" });

  assert.equal(result.ok, false);
  assert.equal(result.errors.name, "Enter the student's name.");
  assert.equal(result.errors.rollNumber, "Enter a roll number.");
  assert.equal(result.students, roster);
});

test("rejects duplicate roll numbers regardless of case and extra spaces", () => {
  const validation = validateStudentInput(
    { name: "New Student", rollNumber: " 2026-014 " },
    roster,
  );

  assert.equal(validation.isValid, false);
  assert.equal(validation.errors.rollNumber, "That roll number is already in use.");
});

test("enforces the displayed input length limits", () => {
  const validation = validateStudentInput({
    name: "N".repeat(MAX_NAME_LENGTH + 1),
    rollNumber: "R".repeat(MAX_ROLL_NUMBER_LENGTH + 1),
  });

  assert.equal(validation.isValid, false);
  assert.match(validation.errors.name, /80 characters or fewer/);
  assert.match(validation.errors.rollNumber, /30 characters or fewer/);
});

test("searches student names and roll numbers without case sensitivity", () => {
  assert.deepEqual(filterStudents(roster, "  AYESHA "), [roster[0]]);
  assert.deepEqual(filterStudents(roster, "2026-015"), [roster[1]]);
  assert.deepEqual(filterStudents(roster, "not here"), []);
  assert.deepEqual(filterStudents(roster, ""), roster);
});

test("deletes only the selected student and leaves the original roster intact", () => {
  const remaining = deleteStudent(roster, "1");

  assert.deepEqual(remaining, [roster[1]]);
  assert.equal(roster.length, 2);
  assert.deepEqual(deleteStudent(roster, "missing"), roster);
});

test("creates concise initials for single and multi-part names", () => {
  assert.equal(getStudentInitials("Ayesha Khan"), "AK");
  assert.equal(getStudentInitials("Bilal"), "BI");
  assert.equal(getStudentInitials(""), "?");
});

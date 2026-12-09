const studentForm = document.getElementById("studentForm");
const resultsTable = document.getElementById("resultsTable");
const searchInput = document.getElementById("searchInput");

let students = [];

try {
    students = JSON.parse(localStorage.getItem("students")) || [];
} catch {
    students = [];
}

// Determine student grade
function calculateGrade(score) {
    if (score >= 70) return "A";
    if (score >= 60) return "B";
    if (score >= 50) return "C";
    if (score >= 45) return "D";
    if (score >= 40) return "E";
    return "F";
}

// Safely display user-provided text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Save student records
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Display student records
function displayStudents(list = students) {
    resultsTable.innerHTML = "";

    list.forEach(student => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.matric)}</td>
            <td>${student.score}</td>
            <td>${student.grade}</td>
            <td>
                <button class="delete-btn"
                    data-id="${student.id}">Delete</button>
            </td>
        `;

        resultsTable.appendChild(row);
    });

    updateStatistics();
}

// Update dashboard statistics
function updateStatistics() {
    const total = students.length;

    const average = total
        ? students.reduce((sum, student) => sum + student.score, 0) / total
        : 0;

    const passed = students.filter(student => student.score >= 40).length;

    document.getElementById("totalStudents").textContent = total;

    document.getElementById("averageScore").textContent =
        average.toFixed(1);

    document.getElementById("passedStudents").textContent = passed;
}

// Add a new student
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const matric = document.getElementById("matricNumber").value.trim();
    const score = Number(document.getElementById("score").value);

    if (!name || !matric || !Number.isFinite(score) ||
        score < 0 || score > 100) {
        alert("Please enter valid student information and a score from 0 to 100.");
        return;
    }

    const duplicate = students.some(
        student => student.matric.toLowerCase() === matric.toLowerCase()
    );

    if (duplicate) {
        alert("This matriculation number already exists.");
        return;
    }

    const newStudent = {
        id: Date.now().toString(),
        name,
        matric,
        score,
        grade: calculateGrade(score)
    };

    students.push(newStudent);

    saveStudents();
    displayStudents();

    studentForm.reset();

    alert("Student result added successfully!");
});

// Delete student records
resultsTable.addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-btn")) {
        const id = event.target.dataset.id;

        if (confirm("Are you sure you want to delete this student?")) {
            students = students.filter(student => student.id !== id);

            saveStudents();
            displayStudents(searchInput.value.trim().toLowerCase()
                ? students.filter(student =>
                    student.name.toLowerCase().includes(searchInput.value.trim().toLowerCase()) ||
                    student.matric.toLowerCase().includes(searchInput.value.trim().toLowerCase())
                )
                : students
            );
        }
    }
});

// Search student records
searchInput.addEventListener("input", function() {
    const searchTerm = this.value.trim().toLowerCase();

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm) ||
        student.matric.toLowerCase().includes(searchTerm)
    );

    displayStudents(filteredStudents);
});

// Export student results as CSV
document.getElementById("exportBtn").addEventListener("click", function() {
    if (students.length === 0) {
        alert("There are no student records to export.");
        return;
    }

    const headers = ["Student Name", "Matric Number", "Score", "Grade"];

    const rows = students.map(student => [
        student.name,
        student.matric,
        student.score,
        student.grade
    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(","))
        .join("\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student-results.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// Load saved records when application opens
displayStudents();
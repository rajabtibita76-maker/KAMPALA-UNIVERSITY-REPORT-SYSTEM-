
// Student report storage

let students = JSON.parse(
    localStorage.getItem("kuStudents")
) || [];


// Display sections

function showSection(sectionId) {

    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionId)
        .classList.remove("hidden");

    displayStudents();
    updateDashboard();
}


// Calculate grade

function calculateGrade(average) {

    if (average >= 80) {
        return "A";
    }

    if (average >= 70) {
        return "B";
    }

    if (average >= 60) {
        return "C";
    }

    if (average >= 50) {
        return "D";
    }

    return "F";
}


// Save students

document.getElementById("studentForm")
    .addEventListener("submit", function(event) {

    event.preventDefault();

    const studentNumber =
        document.getElementById("studentNumber")
        .value.trim();

    // Prevent duplicate student numbers

    const exists = students.some(student =>
        student.studentNumber.toLowerCase() ===
        studentNumber.toLowerCase()
    );

    if (exists) {
        alert("This student number already exists.");
        return;
    }

    const marks = [
        Number(document.getElementById("mark1").value),
        Number(document.getElementById("mark2").value),
        Number(document.getElementById("mark3").value)
    ];

    const total = marks.reduce((sum, mark) => sum + mark, 0);

    const average = total / marks.length;

    const student = {

        name: document.getElementById("studentName")
            .value.trim(),

        studentNumber: studentNumber,

        course: document.getElementById("course")
            .value.trim(),

        year: document.getElementById("year").value,

        semester: document.getElementById("semester").value,

        subjects: [
            document.getElementById("subject1").value,
            document.getElementById("subject2").value,
            document.getElementById("subject3").value
        ],

        marks: marks,

        total: total,

        average: average,

        grade: calculateGrade(average)

    };

    students.push(student);

    saveStudents();

    this.reset();

    displayStudents();

    updateDashboard();

    alert("Student report saved successfully!");

});


// Save data in browser

function saveStudents() {

    localStorage.setItem(
        "kuStudents",
        JSON.stringify(students)
    );

}


// Display student reports

function displayStudents() {

    const table = document.getElementById("studentTable");

    if (!table) return;

    table.innerHTML = "";

    const searchValue =
        document.getElementById("search")
        .value.toLowerCase();

    const filteredStudents = students.filter(student => {

        return student.name.toLowerCase()
            .includes(searchValue) ||

            student.studentNumber.toLowerCase()
            .includes(searchValue);

    });

    filteredStudents.forEach((student, index) => {

        const row = document.createElement("tr");

        const values = [
            student.name,
            student.studentNumber,
            student.course,
            student.year,
            student.semester,
            student.average.toFixed(2),
            student.grade
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        const printButton = document.createElement("button");

        printButton.textContent = "Print";

        printButton.onclick = function() {
            printReport(student.studentNumber);
        };

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            deleteStudent(student.studentNumber);
        };

        actionCell.appendChild(printButton);

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        table.appendChild(row);

    });

}


// Update dashboard

function updateDashboard() {

    document.getElementById("totalStudents")
        .textContent = students.length;

    document.getElementById("totalReports")
        .textContent = students.length;

}


// Delete student

function deleteStudent(studentNumber) {

    const confirmed = confirm(
        "Are you sure you want to delete this student report?"
    );

    if (!confirmed) return;

    students = students.filter(student =>
        student.studentNumber !== studentNumber
    );

    saveStudents();

    displayStudents();

    updateDashboard();

}


// Print report

function printReport(studentNumber) {

    const student = students.find(student =>
        student.studentNumber === studentNumber
    );

    if (!student) return;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups to print the report.");
        return;
    }

    const subjectRows = student.subjects.map((subject, index) => {

        return `
            <tr>
                <td>${escapeHTML(subject)}</td>
                <td>${student.marks[index]}</td>
            </tr>
        `;

    }).join("");

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Student Academic Report</title>

            <style>
                body {
                    font-family: Arial;
                    padding: 30px;
                }

                h1, h2 {
                    text-align: center;
                    color: #006633;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                }

                th, td {
                    border: 1px solid black;
                    padding: 10px;
                    text-align: left;
                }

                th {
                    background: #eee;
                }
            </style>
        </head>

        <body>

            <h1>KAMPALA UNIVERSITY</h1>

            <h2>STUDENT ACADEMIC REPORT</h2>

            <p><b>Student Name:</b>
                ${escapeHTML(student.name)}</p>

            <p><b>Student Number:</b>
                ${escapeHTML(student.studentNumber)}</p>

            <p><b>Course:</b>
                ${escapeHTML(student.course)}</p>

            <p><b>Academic Year:</b>
                ${escapeHTML(student.year)}</p>

            <p><b>Semester:</b>
                ${escapeHTML(student.semester)}</p>

            <table>

                <tr>
                    <th>Subject</th>
                    <th>Marks</th>
                </tr>

                ${subjectRows}

            </table>

            <h3>Total Marks: ${student.total}</h3>

            <h3>Average: ${student.average.toFixed(2)}%</h3>

            <h3>Grade: ${student.grade}</h3>

            <p>Academic report demonstration</p>

        </body>
        </html>
    `);

    printWindow.document.close();

    printWindow.onload = function() {

        printWindow.print();

    };

}


// Prevent HTML injection in printed student details

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return entities[character];

    });

}


// Load saved students

displayStudents();

updateDashboard();



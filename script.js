// ==============================
// DOM Elements
// ==============================

const newWorkoutBtn = document.getElementById("newWorkoutBtn");
const workoutForm = document.getElementById("workoutForm");
const cancelWorkoutBtn = document.getElementById("cancelWorkoutBtn");
const addExerciseBtn = document.getElementById("addExerciseBtn");
const exerciseContainer = document.getElementById("exerciseContainer");
const exerciseTemplate = document.getElementById("exerciseTemplate");

// ==============================
// Show / Hide Workout Form
// ==============================

newWorkoutBtn.addEventListener("click", () => {

    workoutForm.classList.remove("hidden");

    document.getElementById("workoutDate").value =
        new Date().toISOString().split("T")[0];

});

cancelWorkoutBtn.addEventListener("click", () => {

    workoutForm.classList.add("hidden");

    exerciseContainer.innerHTML = "";

});

// ==============================
// Create Set Row
// ==============================

function createSetRow(setNumber) {

    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${setNumber}</td>

        <td>
            <input
                type="number"
                class="weight"
                placeholder="Weight"
            >
        </td>

        <td>
            <input
                type="number"
                class="reps"
                placeholder="Reps"
            >
        </td>

        <td>
            <button class="deleteSet">
                ❌
            </button>
        </td>
    `;

    row.querySelector(".deleteSet").addEventListener("click", () => {

        row.remove();
        updateSetNumbers(row.closest("tbody"));

    });

    return row;

}

// ==============================
// Update Set Numbers
// ==============================

function updateSetNumbers(tbody) {

    [...tbody.children].forEach((row, index) => {

        row.children[0].textContent = index + 1;

    });

}

// ==============================
// Add Exercise
// ==============================

addExerciseBtn.addEventListener("click", () => {

    const clone = exerciseTemplate.content.cloneNode(true);

    const card = clone.querySelector(".exerciseCard");

    const setContainer = card.querySelector(".setContainer");

    // Default 3 Sets

    setContainer.appendChild(createSetRow(1));
    setContainer.appendChild(createSetRow(2));
    setContainer.appendChild(createSetRow(3));

    // Add Set

    card.querySelector(".addSet").addEventListener("click", () => {

        const total = setContainer.children.length + 1;

        setContainer.appendChild(createSetRow(total));

    });

    // Delete Exercise

    card.querySelector(".deleteExercise").addEventListener("click", () => {

        card.remove();

    });

    exerciseContainer.appendChild(card);

});

// ========================================
// Local Storage
// ========================================

const STORAGE_KEY = "gymWorkouts";

let workouts = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// =====================================
// Find Personal Record
// =====================================

function getPersonalRecord(exerciseName) {

    let maxWeight = 0;

    workouts.forEach(workout => {

        workout.exercises.forEach(exercise => {

            if (exercise.name === exerciseName) {

                exercise.sets.forEach(set => {

                    if (set.weight > maxWeight) {
                        maxWeight = set.weight;
                    }

                });

            }

        });

    });

    return maxWeight;

}

// ========================================
// Save Workout
// ========================================

const saveWorkoutBtn = document.getElementById("saveWorkoutBtn");

saveWorkoutBtn.addEventListener("click", saveWorkout);

function saveWorkout() {

    const date = document.getElementById("workoutDate").value;
    const name = document.getElementById("workoutName").value;
    const notes = document.getElementById("workoutNotes").value;

    if (!date || !name) {
        alert("Please fill workout name and date.");
        return;
    }

    const exercises = [];

    document.querySelectorAll(".exerciseCard").forEach(card => {

        const exerciseName = card.querySelector(".exerciseName").value;

        if (!exerciseName) return;

        const sets = [];

        let currentPR = getPersonalRecord(exerciseName);

        card.querySelectorAll("tbody tr").forEach(row => {

            const weight = Number(row.querySelector(".weight").value);
            const reps = Number(row.querySelector(".reps").value);

            if (weight || reps) {

                const isPR = weight >= currentPR;

                if (isPR) {
                    currentPR = weight;
                }

                sets.push({
                    weight,
                    reps,
                    isPR
                });

            }

        });

        if (sets.length > 0) {
            exercises.push({
                name: exerciseName,
                sets
            });
        }

    });

    if (exercises.length === 0) {
        alert("Please add at least one exercise.");
        return;
    }

    workouts.unshift({
        id: Date.now(),
        date,
        workoutName: name,
        notes,
        exercises
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));

    clearForm();

    renderHistory();

    updateDashboard();

}

function clearForm() {

    document.getElementById("workoutDate").value = "";

    document.getElementById("workoutName").value = "";

    document.getElementById("workoutNotes").value = "";

    exerciseContainer.innerHTML = "";

    workoutForm.classList.add("hidden");

}

function calculateVolume(exercises) {

    let volume = 0;

    exercises.forEach(ex => {

        ex.sets.forEach(set => {

            volume += set.weight * set.reps;

        });

    });

    return volume;

}

const historyContainer = document.getElementById("historyContainer");

function renderHistory() {

    historyContainer.innerHTML = "";

    workouts.forEach(workout => {

        const volume = calculateVolume(workout.exercises);

        const card = document.createElement("div");

        card.className = "card";

        // Create card HTML first
        card.innerHTML = `
            <div class="historyHeader">

                <h2>${workout.workoutName}</h2>

                <p>${workout.date}</p>

                <p>${workout.exercises.length} Exercises</p>

                <p><strong>Volume:</strong> ${volume.toLocaleString()} kg</p>

                <div class="historyButtons">
                    <button class="viewWorkout">View</button>
                    <button class="deleteWorkout">Delete</button>
                </div>

            </div>

            <div class="exerciseHistory hidden"></div>
        `;

        // NOW the element exists
        const detailContainer = card.querySelector(".exerciseHistory");

        // --------------------------
        // Add Exercise Details Here
        // --------------------------

        workout.exercises.forEach(exercise => {

            const section = document.createElement("div");

            section.className = "exerciseDetails";

            let html = `
                <h3>${exercise.name}</h3>

                <table>

                    <thead>
                        <tr>
                            <th>Set</th>
                            <th>Weight</th>
                            <th>Reps</th>
                            <th>PR</th>
                        </tr>
                    </thead>

                    <tbody>
            `;

            exercise.sets.forEach((set, index) => {

                html += `
                    <tr>

                        <td>${index + 1}</td>

                        <td>${set.weight} kg</td>

                        <td>${set.reps}</td>

                        <td>${set.isPR ? "🏆" : "-"}</td>

                    </tr>
                `;

            });

            html += `
                    </tbody>
                </table>
            `;

            section.innerHTML = html;

            detailContainer.appendChild(section);

        });

        // --------------------------
        // View Button
        // --------------------------

        const viewBtn = card.querySelector(".viewWorkout");

        viewBtn.addEventListener("click", () => {

            detailContainer.classList.toggle("hidden");

            viewBtn.textContent = detailContainer.classList.contains("hidden")
                ? "View"
                : "Hide";

        });

        // --------------------------
        // Delete Button
        // --------------------------

        card.querySelector(".deleteWorkout").addEventListener("click", () => {

            if (confirm("Delete workout?")) {

                workouts = workouts.filter(w => w.id !== workout.id);

                localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));

                renderHistory();

                updateDashboard();

            }

        });

        historyContainer.appendChild(card);

    });

}

function updateDashboard() {

    document.getElementById("totalWorkout").textContent = workouts.length;

    let exerciseCount = 0;
    let totalVolume = 0;
    let totalPR = 0;

    workouts.forEach(workout => {

        exerciseCount += workout.exercises.length;

        totalVolume += calculateVolume(workout.exercises);

        workout.exercises.forEach(exercise => {

            exercise.sets.forEach(set => {

                if (set.isPR) {
                    totalPR++;
                }

            });

        });

    });

    document.getElementById("totalExercise").textContent = exerciseCount;

    document.getElementById("totalVolume").textContent =
        totalVolume.toLocaleString() + " kg";

    document.getElementById("totalPR").textContent = totalPR;

}

const search = document.getElementById("searchWorkout");

search.addEventListener("input", () => {

    const value = search.value.toLowerCase();

    document.querySelectorAll("#historyContainer .card")
        .forEach(card => {

            const text = card.innerText.toLowerCase();

            card.style.display =
                text.includes(value)
                    ? "block"
                    : "none";

        });

});

renderHistory();

updateDashboard();
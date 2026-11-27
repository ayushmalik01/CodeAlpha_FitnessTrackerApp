// ======================================
// FITTRACK - FITNESS TRACKER APPLICATION
// ======================================

// HTML Elements
const activityForm = document.getElementById("activity-form");
const activityType = document.getElementById("activity-type");
const durationInput = document.getElementById("duration");
const stepsInput = document.getElementById("steps");
const caloriesInput = document.getElementById("calories");

const totalSteps = document.getElementById("total-steps");
const totalCalories = document.getElementById("total-calories");
const totalWorkout = document.getElementById("total-workout");

const stepsProgress = document.getElementById("steps-progress");
const caloriesProgress = document.getElementById("calories-progress");

const stepsProgressText = document.getElementById("steps-progress-text");
const caloriesProgressText = document.getElementById("calories-progress-text");

const activityList = document.getElementById("activity-list");
const currentDate = document.getElementById("current-date");

// Goals
const STEPS_GOAL = 10000;
const CALORIES_GOAL = 500;

// Local Date Helper
function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Load Saved Activities
let activities = [];

try {
    const savedActivities = JSON.parse(
        localStorage.getItem("fitnessActivities") || "[]"
    );

    if (Array.isArray(savedActivities)) {
        activities = savedActivities.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.type === "string" &&
            typeof item.date === "string" &&
            Number.isFinite(item.duration) &&
            Number.isFinite(item.steps) &&
            Number.isFinite(item.calories)
        );
    }
} catch (error) {
    console.error("Unable to load saved activities:", error);
}

// Save Activities
function saveActivities() {
    localStorage.setItem(
        "fitnessActivities",
        JSON.stringify(activities)
    );
}

// Display Current Date
function displayDate() {
    currentDate.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

// Calculate Daily Statistics
function updateDashboard() {

    const today = getLocalDate();

    const todayActivities = activities.filter(
        activity => activity.date === today
    );

    const steps = todayActivities.reduce(
        (sum, item) => sum + item.steps, 0
    );

    const calories = todayActivities.reduce(
        (sum, item) => sum + item.calories, 0
    );

    const workout = todayActivities.reduce(
        (sum, item) => sum + item.duration, 0
    );

    totalSteps.textContent = steps.toLocaleString("en-IN");
    totalCalories.textContent = calories.toLocaleString("en-IN");
    totalWorkout.textContent = workout;

    // Update Steps Progress
    const stepsPercentage = Math.min(
        (steps / STEPS_GOAL) * 100, 100
    );

    stepsProgress.style.width = stepsPercentage + "%";

    stepsProgressText.textContent =
        `${steps.toLocaleString("en-IN")} / ${STEPS_GOAL.toLocaleString("en-IN")}`;

    // Update Calories Progress
    const caloriesPercentage = Math.min(
        (calories / CALORIES_GOAL) * 100, 100
    );

    caloriesProgress.style.width = caloriesPercentage + "%";

    caloriesProgressText.textContent =
        `${calories} / ${CALORIES_GOAL}`;
}

// Add Fitness Activity
activityForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const type = activityType.value;
    const duration = Number(durationInput.value);
    const steps = Number(stepsInput.value);
    const calories = Number(caloriesInput.value);

    if (!type) {
        alert("Please select an activity!");
        return;
    }

    if (
        !Number.isSafeInteger(duration) ||
        duration <= 0 ||
        !Number.isSafeInteger(steps) ||
        steps < 0 ||
        !Number.isSafeInteger(calories) ||
        calories < 0
    ) {
        alert("Please enter valid activity details.");
        return;
    }

    const newActivity = {
        id: crypto.randomUUID(),
        type: type,
        duration: duration,
        steps: steps,
        calories: calories,
        date: getLocalDate()
    };

    activities.push(newActivity);

    saveActivities();

    updateDashboard();
    displayActivities();
    updateWeeklyChart();

    activityForm.reset();

    alert("Fitness activity added successfully!");
});

// Display Activity History
function displayActivities() {

    activityList.innerHTML = "";

    if (activities.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No activities recorded yet.";

        activityList.appendChild(message);

        return;
    }

    const sortedActivities = [...activities].sort(
        (a, b) =>
            b.date.localeCompare(a.date) ||
            b.id.localeCompare(a.id)
    );

    sortedActivities.forEach(activity => {

        const item = document.createElement("div");
        item.className = "activity-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = activity.type;

        const information = document.createElement("p");

        information.textContent =
            `Date: ${activity.date} | Duration: ${activity.duration} minutes | Steps: ${activity.steps.toLocaleString("en-IN")} | Calories: ${activity.calories}`;

        details.appendChild(title);
        details.appendChild(information);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            const confirmed = confirm(
                "Are you sure you want to delete this activity?"
            );

            if (confirmed) {

                activities = activities.filter(
                    item => item.id !== activity.id
                );

                saveActivities();

                updateDashboard();
                displayActivities();
                updateWeeklyChart();
            }
        });

        item.appendChild(details);
        item.appendChild(deleteButton);

        activityList.appendChild(item);

    });
}

// Weekly Chart
let fitnessChart = null;

function updateWeeklyChart() {

    const labels = [];
    const weeklySteps = [];
    const weeklyCalories = [];

    for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);

        const dateString = getLocalDate(date);

        labels.push(
            date.toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric"
            })
        );

        const dailyActivities = activities.filter(
            item => item.date === dateString
        );

        const steps = dailyActivities.reduce(
            (sum, item) => sum + item.steps, 0
        );

        const calories = dailyActivities.reduce(
            (sum, item) => sum + item.calories, 0
        );

        weeklySteps.push(steps);
        weeklyCalories.push(calories);
    }

    if (fitnessChart) {
        fitnessChart.destroy();
    }

    const chartCanvas = document.getElementById("fitnessChart");

    fitnessChart = new Chart(chartCanvas, {

        type: "bar",

        data: {
            labels: labels,

            datasets: [
                {
                    label: "Steps",
                    data: weeklySteps,
                    backgroundColor: "#38d996",
                    borderRadius: 6
                },
                {
                    label: "Calories Burned",
                    data: weeklyCalories,
                    backgroundColor: "#667eea",
                    borderRadius: 6
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,

            plugins: {
                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#aab4c5"
                    },
                    grid: {
                        color: "#35445a"
                    }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#aab4c5"
                    },
                    grid: {
                        color: "#35445a"
                    }
                }
            }
        }

    });
}

// Initialize Application
displayDate();
updateDashboard();
displayActivities();
updateWeeklyChart();
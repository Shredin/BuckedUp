let count = Number(localStorage.getItem("count")) || 0;

const totalDisplay = document.getElementById("total");
const addButton = document.getElementById("addButton");
const undoButton = document.getElementById("undoButton");
const resetButton = document.getElementById("resetButton");

function updateDisplay() {
    totalDisplay.textContent = (count * 277 / 100).toFixed(2);

    localStorage.setItem("count", count);
}

addButton.addEventListener("click", function() {
    count++;
    updateDisplay();
});

undoButton.addEventListener("click", function() {
    if (count > 0) {
        count--;
        updateDisplay();
    }
});

resetButton.addEventListener("click", function() {
    if (confirm("Are you sure you want to reset the total?")) {
        count = 0;
        updateDisplay();
    }
});

function showScreen(screenId) {

    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    document.getElementById(screenId).classList.add("active");

}

let dailyExpenses = JSON.parse(
    localStorage.getItem("dailyExpenses") || "[]"
);

let selectedExpenseIndex = null;

function addDailyExpense() {

    let expenseName = prompt("Enter expense name:");

    if (expenseName === null) return;

    expenseName = expenseName.trim();

    if (expenseName === "") return;

    dailyExpenses.push(expenseName);

    localStorage.setItem(
        "dailyExpenses",
        JSON.stringify(dailyExpenses)
    );

    renderDailyExpenses();

}

function renderDailyExpenses() {

    const expenseList = document.getElementById(
        "dailyExpenseList"
    );

    expenseList.innerHTML = "";

    dailyExpenses.forEach((expense, index) => {

        const button = document.createElement("button");

        button.textContent = expense;

        button.classList.add("expenseButton");

        button.addEventListener("click", () => {
            openExpense(index);
        });

        expenseList.appendChild(button);

    });

}

function openExpense(index) {

    selectedExpenseIndex = index;

    document.getElementById("expenseTitle").textContent =
        dailyExpenses[index];

    showScreen("expenseScreen");

}

function renameExpense() {

    if (selectedExpenseIndex === null) return;

    let newName = prompt(
        "Enter a new expense name:",
        dailyExpenses[selectedExpenseIndex]
    );

    if (newName === null) return;

    newName = newName.trim();

    if (newName === "") return;

    dailyExpenses[selectedExpenseIndex] = newName;

    localStorage.setItem(
        "dailyExpenses",
        JSON.stringify(dailyExpenses)
    );

    document.getElementById("expenseTitle").textContent =
        newName;

    renderDailyExpenses();

}

function deleteExpense() {

    if (selectedExpenseIndex === null) return;

    const expenseName = dailyExpenses[selectedExpenseIndex];

    if (!confirm(`Are you sure you want to delete ${expenseName}?`)) {
        return;
    }

    dailyExpenses.splice(selectedExpenseIndex, 1);

    localStorage.setItem(
        "dailyExpenses",
        JSON.stringify(dailyExpenses)
    );

    selectedExpenseIndex = null;

    renderDailyExpenses();

    showScreen("dailyScreen");

}

renderDailyExpenses();

updateDisplay();
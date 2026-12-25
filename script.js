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

let dailyRecords = JSON.parse(
    localStorage.getItem("dailyRecords") || "{}"
);

let monthlyExpenses = JSON.parse(
    localStorage.getItem("monthlyExpenses") || "[]"
);

const MAX_MONTHLY_EXPENSES = 20;

let selectedMonthlyExpenseIndex = null;

const MAX_UNDO_HISTORY = 20;

dailyExpenses = dailyExpenses.map(expense => {

    if (typeof expense === "string") {

        return {
            id: crypto.randomUUID(),
            name: expense,
            price: null,
            savedTotal: 0,
            buckedTotal: 0,
            history: []
        };

    }

    return {
        ...expense,
        savedTotal: expense.savedTotal ?? 0,
        buckedTotal: -Math.abs(expense.buckedTotal ?? 0),
        history: (expense.history ?? []).slice(-MAX_UNDO_HISTORY)
    };

});

localStorage.setItem(
    "dailyExpenses",
    JSON.stringify(dailyExpenses)
);

let selectedExpenseIndex = null;

const MAX_DAILY_EXPENSES = 20;


function addDailyExpense() {

    if (dailyExpenses.length >= MAX_DAILY_EXPENSES) {

        alert("You have reached the daily expense limit.");

        return;

    }

    let expenseName = prompt("Enter expense name:");

    if (expenseName === null) return;

    expenseName = expenseName.trim();

    if (expenseName === "") return;

    dailyExpenses.push({
    id: crypto.randomUUID(),
    name: expenseName,
    price: null,
    savedTotal: 0,
    buckedTotal: 0,
    history: []
});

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

        button.textContent = expense.name;

        button.classList.add("expenseButton");

        button.addEventListener("click", () => {
            openExpense(index);
        });

        expenseList.appendChild(button);

    });

    updateDailyExpenseCount();

}

function openExpense(index) {

    selectedExpenseIndex = index;

    document.getElementById("expenseTitle").textContent =
        dailyExpenses[index].name;

    updateExpensePrice();

    updateExpenseTallies();

    showScreen("expenseScreen");

}

function renameExpense() {

    if (selectedExpenseIndex === null) return;

    let newName = prompt(
        "Enter a new expense name:",
        dailyExpenses[selectedExpenseIndex].name
    );

    if (newName === null) return;

    newName = newName.trim();

    if (newName === "") return;

    dailyExpenses[selectedExpenseIndex].name = newName;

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

    const expenseName = dailyExpenses[selectedExpenseIndex].name;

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

function formatCurrency(cents) {

    const sign = cents < 0 ? "-" : "";

    return sign + "$" +
        (Math.abs(cents) / 100).toFixed(2);

}

function setExpensePrice() {

    if (selectedExpenseIndex === null) return;

    const expense = dailyExpenses[selectedExpenseIndex];

    let priceInput = prompt(
        "Enter the price ($):",
        expense.price === null
            ? ""
            : (expense.price / 100).toFixed(2)
    );

    if (priceInput === null) return;

    priceInput = priceInput.trim().replace(/^\$/, "").trim();

    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(priceInput)) {

        alert("Please enter a valid price.");

        return;

    }

    const price = Number(priceInput);

    if (!Number.isFinite(price) || price > 999999999) {

        alert("Please enter a valid price.");

        return;

    }

    expense.price = Math.round(price * 100 + 0.0000001);

    localStorage.setItem(
        "dailyExpenses",
        JSON.stringify(dailyExpenses)
    );

            updateExpensePrice();

    updateExpenseTallies();

}

function updateExpensePrice() {

    const expense = dailyExpenses[selectedExpenseIndex];

    const priceDisplay = document.getElementById(
        "expensePrice"
    );

    const priceButton = document.getElementById(
        "setPriceButton"
    );

    if (expense.price === null) {

        priceDisplay.textContent = "Not set";

        priceButton.textContent = "Set Price";

    } else {

        priceDisplay.textContent =
            formatCurrency(expense.price);

        priceButton.textContent = "Change Price";

    }

}

function updateDailyExpenseCount() {

    const count = dailyExpenses.length;

    const limitReached = count >= MAX_DAILY_EXPENSES;

    document.getElementById("dailyExpenseCount").textContent =
        `${count}/${MAX_DAILY_EXPENSES}`;

    document.getElementById("addDailyExpenseButton").disabled =
        limitReached;

    document.getElementById("dailyExpenseCount")
        .classList.toggle("limitReached", limitReached);

    document.getElementById("dailyExpenseLimitMessage").textContent =
        limitReached ? "Expense limit reached" : "";

}

function recordSaved() {

    if (selectedExpenseIndex === null) return;

    const expense = dailyExpenses[selectedExpenseIndex];

    if (expense.price === null) return;

    const dateKey = getLocalDateKey();

    expense.savedTotal += expense.price;

    addExpenseHistory(
        expense,
        "saved",
        expense.price,
        dateKey
    );

    recordDailyAction(
        expense,
        "saved",
        expense.price,
        dateKey
    );

    localStorage.setItem(
        "dailyExpenses",
        JSON.stringify(dailyExpenses)
    );

    updateExpenseTallies();

}

function recordBuckedUp() {

    if (selectedExpenseIndex === null) return;

    const expense = dailyExpenses[selectedExpenseIndex];

    if (expense.price === null) return;

    const dateKey = getLocalDateKey();

    expense.buckedTotal -= expense.price;

    addExpenseHistory(
        expense,
        "bucked",
        expense.price,
        dateKey
    );

    recordDailyAction(
        expense,
        "bucked",
        expense.price,
        dateKey
    );

    localStorage.setItem(
        "dailyExpenses",
        JSON.stringify(dailyExpenses)
    );

    updateExpenseTallies();

}

function updateExpenseTallies() {

    const expense = dailyExpenses[selectedExpenseIndex];

    document.getElementById("savedTotal").textContent =
        formatCurrency(expense.savedTotal);

    document.getElementById("buckedTotal").textContent =
        formatCurrency(expense.buckedTotal);


    // Calculate the net total

    const netTotal =
        expense.savedTotal + expense.buckedTotal;

    const netDisplay =
        document.getElementById("netTotal");

    netDisplay.textContent = formatCurrency(netTotal);


    // Set the total colour

    netDisplay.classList.remove(
        "positiveTotal",
        "negativeTotal",
        "neutralTotal"
    );

    if (netTotal > 0) {

        netDisplay.classList.add("positiveTotal");

    } else if (netTotal < 0) {

        netDisplay.classList.add("negativeTotal");

    } else {

        netDisplay.classList.add("neutralTotal");

    }


    // Update tracking buttons

    const priceSet = expense.price !== null;

    document.getElementById("savedButton").disabled =
        !priceSet;

    document.getElementById("buckedButton").disabled =
        !priceSet;

    document.getElementById("savedButtonAmount").textContent =
        priceSet
            ? "+" + formatCurrency(expense.price)
            : "Set a price first";

    document.getElementById("buckedButtonAmount").textContent =
        priceSet
            ? "-" + formatCurrency(expense.price)
            : "Set a price first";


    updateUndoButton();

}

function undoExpenseAction() {

    if (selectedExpenseIndex === null) return;

    const expense = dailyExpenses[selectedExpenseIndex];

    if (expense.history.length === 0) return;

    const lastAction = expense.history.pop();

    if (lastAction.type === "saved") {

    expense.savedTotal -= lastAction.amount;

} else if (lastAction.type === "bucked") {

    expense.buckedTotal += lastAction.amount;

}

    localStorage.setItem(
        "dailyExpenses",
        JSON.stringify(dailyExpenses)
    );

    updateExpenseTallies();

}

function updateUndoButton() {

    const expense = dailyExpenses[selectedExpenseIndex];

    const undoButton = document.getElementById(
        "undoExpenseButton"
    );

    const lastActionDisplay = document.getElementById(
        "lastExpenseAction"
    );

    undoButton.disabled = expense.history.length === 0;

    if (expense.history.length === 0) {

        lastActionDisplay.textContent =
            "No actions to undo";

        return;

    }

    const lastAction =
        expense.history[expense.history.length - 1];

    const actionName = lastAction.type === "saved"
        ? "$aved!"
        : "Bucked Up";

    const actionSign = lastAction.type === "saved"
    ? "+"
    : "-";

lastActionDisplay.textContent =
    "Last action: " + actionName +
    " " + actionSign +
    formatCurrency(lastAction.amount);

}

function addExpenseHistory(expense, type, amount, dateKey) {

    expense.history.push({
        type: type,
        amount: amount,
        date: dateKey
    });

    if (expense.history.length > MAX_UNDO_HISTORY) {

        expense.history.splice(
            0,
            expense.history.length - MAX_UNDO_HISTORY
        );

    }

}

function updateDateTime() {

    const now = new Date();

    const dateOptions = {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    };

    const timeOptions = {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    };

    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-CA", dateOptions);

    document.getElementById("currentTime").textContent =
        now.toLocaleTimeString("en-US", timeOptions);

}

function getLocalDateKey(date = new Date()) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

function saveDailyRecords() {

    localStorage.setItem(
        "dailyRecords",
        JSON.stringify(dailyRecords)
    );

}

function getDailyRecord(dateKey) {

    if (!dailyRecords[dateKey]) {

        dailyRecords[dateKey] = {
            expenses: {}
        };

    }

    return dailyRecords[dateKey];

}

function getDailyExpenseRecord(dateKey, expense) {

    const dayRecord = getDailyRecord(dateKey);

    if (!dayRecord.expenses[expense.id]) {

        dayRecord.expenses[expense.id] = {
            name: expense.name,
            saved: 0,
            bucked: 0,
            savedCount: 0,
            buckedCount: 0
        };

    }

    return dayRecord.expenses[expense.id];

}

function recordDailyAction(expense, type, amount, dateKey) {

    const record = getDailyExpenseRecord(
        dateKey,
        expense
    );

    if (type === "saved") {

        record.saved += amount;
        record.savedCount++;

    } else if (type === "bucked") {

        record.bucked -= amount;
        record.buckedCount++;

    }

    saveDailyRecords();

}

function saveMonthlyExpenses() {

    localStorage.setItem(
        "monthlyExpenses",
        JSON.stringify(monthlyExpenses)
    );

}

function addMonthlyExpense() {

    if (monthlyExpenses.length >= MAX_MONTHLY_EXPENSES) {
        return;
    }

    const input = prompt("Enter monthly expense name:");

    if (input === null) return;

    const expenseName = input.trim();

    if (expenseName === "") return;

    monthlyExpenses.push({
        id: crypto.randomUUID(),
        name: expenseName,
        price: null
    });

    saveMonthlyExpenses();

    renderMonthlyExpenses();

}

function renderMonthlyExpenses() {

    const list = document.getElementById(
        "monthlyExpenseList"
    );

    list.innerHTML = "";

    monthlyExpenses.forEach((expense, index) => {

        const button = document.createElement("button");

        button.className =
            "expenseButton monthlyExpenseButton";


        // Expense name

        const name = document.createElement("span");

        name.className = "monthlyExpenseName";

        name.textContent = expense.name;


        // Expense price

        const price = document.createElement("span");

        price.className = "monthlyExpensePrice";

        price.textContent = expense.price === null
            ? "Not set"
            : formatCurrency(expense.price);


        // Assemble the button

        button.appendChild(name);

        button.appendChild(price);

        button.addEventListener("click", () => {

            openMonthlyExpense(index);

        });

        list.appendChild(button);

    });

        updateMonthlyExpenseCount();

    updateMonthlyTotal();

}


function updateMonthlyExpenseCount() {

    const count = monthlyExpenses.length;

    const countDisplay = document.getElementById(
        "monthlyExpenseCount"
    );

    const addButton = document.getElementById(
        "addMonthlyExpenseButton"
    );

    const limitMessage = document.getElementById(
        "monthlyExpenseLimitMessage"
    );

    const limitReached = count >= MAX_MONTHLY_EXPENSES;

    countDisplay.textContent =
        `${count}/${MAX_MONTHLY_EXPENSES}`;

    addButton.disabled = limitReached;

    countDisplay.classList.toggle(
        "limitReached",
        limitReached
    );

    limitMessage.textContent = limitReached
        ? "Monthly expense limit reached."
        : "";

}

function openMonthlyExpense(index) {

    selectedMonthlyExpenseIndex = index;

    const expense = monthlyExpenses[index];

    document.getElementById(
        "monthlyExpenseTitle"
    ).textContent = expense.name;

    updateMonthlyExpensePrice();

    showScreen("monthlyExpenseScreen");

}

function updateMonthlyExpensePrice() {

    if (selectedMonthlyExpenseIndex === null) return;

    const expense =
        monthlyExpenses[selectedMonthlyExpenseIndex];

    const priceDisplay = document.getElementById(
        "monthlyExpensePrice"
    );

    const priceButton = document.getElementById(
        "setMonthlyPriceButton"
    );

    if (expense.price === null) {

        priceDisplay.textContent = "Not set";

        priceButton.textContent = "Set Price";

    } else {

        priceDisplay.textContent =
            formatCurrency(expense.price);

        priceButton.textContent = "Change Price";

    }

}

function renameMonthlyExpense() {

    if (selectedMonthlyExpenseIndex === null) return;

    const expense =
        monthlyExpenses[selectedMonthlyExpenseIndex];

    const input = prompt(
        "Rename monthly expense:",
        expense.name
    );

    if (input === null) return;

    const newName = input.trim();

    if (newName === "") return;

    expense.name = newName;

    saveMonthlyExpenses();

    document.getElementById(
        "monthlyExpenseTitle"
    ).textContent = expense.name;

    renderMonthlyExpenses();

}

function deleteMonthlyExpense() {

    if (selectedMonthlyExpenseIndex === null) return;

    const expense =
        monthlyExpenses[selectedMonthlyExpenseIndex];

    const confirmed = confirm(
        `Are you sure you want to delete "${expense.name}"?`
    );

    if (!confirmed) return;

    monthlyExpenses.splice(
        selectedMonthlyExpenseIndex,
        1
    );

    selectedMonthlyExpenseIndex = null;

    saveMonthlyExpenses();

    renderMonthlyExpenses();

    showScreen("monthlyScreen");

}

function setMonthlyExpensePrice() {

    if (selectedMonthlyExpenseIndex === null) return;

    const expense =
        monthlyExpenses[selectedMonthlyExpenseIndex];

    const currentPrice = expense.price === null
        ? ""
        : (expense.price / 100).toFixed(2);

    const input = prompt(
        "Enter monthly cost:",
        currentPrice
    );

    if (input === null) return;

    const cleanedInput = input.trim().replace(/^\$/, "");

    if (!/^\d+(\.\d{1,2})?$/.test(cleanedInput)) {

        alert("Please enter a valid price.");

        return;

    }

    const price = Number(cleanedInput);

    if (!Number.isFinite(price) ||
        price < 0 ||
        price > 999999999) {

        alert("Please enter a valid price.");

        return;

    }

    expense.price = Math.round(price * 100);

    saveMonthlyExpenses();

    updateMonthlyExpensePrice();

    renderMonthlyExpenses();

}

function updateMonthlyTotal() {

    const total = monthlyExpenses.reduce(
        (sum, expense) => sum + (expense.price ?? 0),
        0
    );

    document.getElementById("monthlyTotal").textContent =
        formatCurrency(total);

}

updateDateTime();

setInterval(updateDateTime, 1000);

renderDailyExpenses();

renderMonthlyExpenses();

updateDisplay();
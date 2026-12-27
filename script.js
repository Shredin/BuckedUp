function showScreen(screenId) {

    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    document.getElementById(screenId).classList.add("active");

}

let monthlyExpenses = JSON.parse(
    localStorage.getItem("monthlyExpenses") || "[]"
);

// Daily Expenses V2

let dailyCategories = JSON.parse(
    localStorage.getItem("dailyCategories") || "[]"
);

let dailyActivity = JSON.parse(
    localStorage.getItem("dailyActivity") || "{}"
);

let dailyAllowanceHistory = JSON.parse(
    localStorage.getItem("dailyAllowanceHistory") || "{}"
);

let selectedDailyCategoryId = null;

let selectedPurchaseOptionId = null;

let lastDailyDateKey = null;

let lastDailyMonthKey = null;

let previousCalendarScreen = null;

let calendarYear = new Date().getFullYear();

let calendarMonth = new Date().getMonth();

let selectedCalendarDate = null;

let calendarMonthlySummaryExpanded = false;

let dailyCategoryHistory = JSON.parse(
    localStorage.getItem("dailyCategoryHistory") || "{}"
);

let lastProcessedAllowanceMonth =
    localStorage.getItem("lastProcessedAllowanceMonth");

const MAX_DAILY_CATEGORIES = 20;

const MAX_PURCHASE_OPTIONS = 20;

const MAX_MONTHLY_EXPENSES = 20;

let selectedMonthlyExpenseIndex = null;

function formatCurrency(cents) {

    const sign = cents < 0 ? "-" : "";

    return sign + "$" +
        (Math.abs(cents) / 100).toFixed(2);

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

// ========================================
// DEVELOPER DATE SIMULATOR
// ========================================

let simulatedDate = null;


function getAppDate() {

    if (simulatedDate !== null) {

        return new Date(simulatedDate.getTime());

    }

    return new Date();

}

function devPreviewDate(dateString) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {

        console.error(
            "Invalid date. Use YYYY-MM-DD."
        );

        return;

    }


    const [year, month, day] =
        dateString.split("-").map(Number);


    const testDate = new Date(
        year,
        month - 1,
        day,
        12,
        0,
        0
    );


    if (getLocalDateKey(testDate) !== dateString) {

        console.error("Invalid calendar date.");

        return;

    }


    const details = getAllowanceMonthDetails(testDate);


    console.table({

        "Test Date": getLocalDateKey(testDate),

        "Month Key": getLocalMonthKey(testDate),

        "Days in Month": details.daysInMonth,

        "Days Remaining": details.daysRemaining,

        "Current Month": details.currentMonthName,

        "Next Month": details.nextMonthName,

        "$50 Prorated Allowance": formatCurrency(
            calculateProratedAllowance(5000, testDate)
        )

    });

}

function getLocalDateKey(date = getAppDate()) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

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

function saveDailyCategories() {

    localStorage.setItem(
        "dailyCategories",
        JSON.stringify(dailyCategories)
    );

}

function saveDailyActivity() {

    localStorage.setItem(
        "dailyActivity",
        JSON.stringify(dailyActivity)
    );

}

function saveDailyAllowanceHistory() {

    localStorage.setItem(
        "dailyAllowanceHistory",
        JSON.stringify(dailyAllowanceHistory)
    );

}

function getLocalMonthKey(date = getAppDate()) {

    return getLocalDateKey(date).slice(0, 7);

}

function addDailyCategory() {

    if (dailyCategories.length >= MAX_DAILY_CATEGORIES) {
        return;
    }

    const input = prompt("Enter daily expense name:");

    if (input === null) return;

    const categoryName = input.trim();

    if (categoryName === "") return;

    dailyCategories.push({
        id: crypto.randomUUID(),
        name: categoryName,
        monthlyAllowance: null,
        purchaseOptions: []
    });

    saveDailyCategories();

    initializeDailyCategoryHistory();

    renderDailyCategories();

}

function renderDailyCategories() {

    const list = document.getElementById(
        "dailyCategoryList"
    );

    list.innerHTML = "";

    dailyCategories.forEach(category => {

    const applicableAllowance =
        getApplicableDailyAllowance(category.id);

    const button = document.createElement("button");

        button.className =
            "expenseButton dailyCategoryButton";


        // Category name

        const name = document.createElement("span");

        name.className = "dailyCategoryName";

        name.textContent = category.name;


        // Monthly spending and allowance

        const allowance = document.createElement("span");

        allowance.className = "dailyCategoryAllowance";

       const monthlySpent = getDailyMonthlySpending(
    category.id
);

allowance.textContent =
    applicableAllowance === null
        ? "Not set"
        : formatCurrency(monthlySpent) +
            " / " +
            formatCurrency(applicableAllowance);


        // Assemble the button

        // Category information row

const infoRow = document.createElement("div");

infoRow.className = "dailyCategoryInfoRow";

infoRow.appendChild(name);

infoRow.appendChild(allowance);

button.appendChild(infoRow);


// Add progress bar when allowance is set

if (applicableAllowance !== null) {

    const progress = document.createElement("div");

    progress.className = "dailyCategoryProgress";

    const fill = document.createElement("div");

    fill.className = "dailyCategoryProgressFill";

    const budget = applicableAllowance;

    const percentage = budget === 0
        ? (monthlySpent > 0 ? 100 : 0)
        : (monthlySpent / budget) * 100;

    fill.style.width =
        `${Math.min(percentage, 100)}%`;

    if (monthlySpent > budget) {

        fill.style.backgroundColor = "#ef4444";

    } else if (percentage >= 75) {

        fill.style.backgroundColor = "#fbbf24";

    } else {

        fill.style.backgroundColor = "#22c55e";

    }

    progress.appendChild(fill);

    button.appendChild(progress);

}

        button.addEventListener("click", () => {

            openDailyCategory(category.id);

        });

        list.appendChild(button);

    });

    

    updateDailyCategoryCount();

    updateDailyCurrentMonth();

}

function updateDailyCategoryCount() {

    const count = dailyCategories.length;

    const countDisplay = document.getElementById(
        "dailyCategoryCount"
    );

    const addButton = document.getElementById(
        "addDailyCategoryButton"
    );

    const limitMessage = document.getElementById(
        "dailyCategoryLimitMessage"
    );

    const limitReached =
        count >= MAX_DAILY_CATEGORIES;

    countDisplay.textContent =
        `${count}/${MAX_DAILY_CATEGORIES}`;

    addButton.disabled = limitReached;

    countDisplay.classList.toggle(
        "limitReached",
        limitReached
    );

    limitMessage.textContent = limitReached
        ? "Daily expense limit reached."
        : "";

}

function updateDailyCurrentMonth() {

    const currentMonth = new Date().toLocaleDateString(
        "en-CA",
        {
            month: "long",
            year: "numeric"
        }
    );

    document.getElementById(
        "dailyCurrentMonth"
    ).textContent = currentMonth;

}

function openDailyCategory(categoryId) {

    selectedDailyCategoryId = categoryId;

    const category = getSelectedDailyCategory();

    if (!category) return;

    updateDailyCategoryScreen();

    showScreen("dailyCategoryScreen");

}

function getSelectedDailyCategory() {

    return dailyCategories.find(
        category => category.id === selectedDailyCategoryId
    ) || null;

}

function updateDailyAllowanceDisplay() {

    const category = getSelectedDailyCategory();

    if (!category) return;


    const applicableAllowance =
        getApplicableDailyAllowance(category.id);

    const regularAllowance =
        category.monthlyAllowance;


    const label = document.getElementById(
        "dailyAllowanceLabel"
    );

    const info = document.getElementById(
        "dailyRegularAllowanceInfo"
    );

    const amount = document.getElementById(
        "dailyRegularAllowanceAmount"
    );

    const effectiveDate = document.getElementById(
        "dailyRegularAllowanceEffectiveDate"
    );


    // Reset the display

    label.textContent = "Monthly Allowance";

    info.hidden = true;

    amount.textContent = "";

    effectiveDate.textContent = "";


    // No allowance has been configured

    if (
        applicableAllowance === null ||
        regularAllowance === null
    ) {

        return;

    }


    // Both allowances are identical

    if (applicableAllowance === regularAllowance) {

        return;

    }


    // Current month has an adjusted allowance

    const currentDate = new Date();

    const currentMonthName =
        currentDate.toLocaleDateString(
            "en-CA",
            {
                month: "long"
            }
        );


    const details = getAllowanceMonthDetails(
        currentDate
    );


    label.textContent =
        currentMonthName + " Allowance";


    amount.textContent =
        "Regular allowance: " +
        formatCurrency(regularAllowance) +
        "/month";


    effectiveDate.textContent =
        "Effective " + details.nextMonthName;


    info.hidden = false;

}

function updateDailyCategoryScreen() {

    const category = getSelectedDailyCategory();

    if (!category) return;

const applicableAllowance =
    getApplicableDailyAllowance(category.id);

    // Category title

    document.getElementById(
        "dailyCategoryTitle"
    ).textContent = category.name;


    // Monthly allowance

    document.getElementById(
        "dailyMonthlyAllowance"
    ).textContent = applicableAllowance === null
        ? "Not set"
        : formatCurrency(applicableAllowance);


    // Allowance button

    document.getElementById(
        "setDailyAllowanceButton"
    ).textContent = applicableAllowance === null
        ? "Set Allowance"
        : "Change Allowance";


    // Update category components

updateDailyAllowanceDisplay();

   updateDailyMonthlyBudget();

renderPurchaseOptions();

updateDailyNoSpendSection();

updateDailyTodaySpending();

}


function renameDailyCategory() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const input = prompt(
        "Rename daily expense:",
        category.name
    );

    if (input === null) return;

    const newName = input.trim();

    if (newName === "") return;

    category.name = newName;

    initializeDailyCategoryHistory();

dailyCategoryHistory[category.id].name =
    category.name;

saveDailyCategoryHistory();

    saveDailyCategories();

    updateDailyCategoryScreen();

    renderDailyCategories();

}

function deleteDailyCategory() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

initializeDailyCategoryHistory();

dailyCategoryHistory[category.id].deletedDate =
    getLocalDateKey();

saveDailyCategoryHistory();

    processDailyMonthlyTransition();

    dailyCategories = dailyCategories.filter(
        item => item.id !== category.id
    );

    selectedDailyCategoryId = null;

    saveDailyCategories();

    renderDailyCategories();

    showScreen("dailyScreen");

}

function getApplicableDailyAllowance(
    categoryId,
    monthKey = getLocalMonthKey()
) {

    const snapshot =
        dailyAllowanceHistory[monthKey]?.[categoryId];


    // Use the historical monthly allowance first

    if (
        snapshot &&
        snapshot.allowance !== undefined &&
        snapshot.allowance !== null
    ) {

        return snapshot.allowance;

    }


    // Fall back to the regular allowance
    // for the current month only

    if (monthKey === getLocalMonthKey()) {

        const category = dailyCategories.find(
            item => item.id === categoryId
        );

        return category?.monthlyAllowance ?? null;

    }


    return null;

}

function getAllowanceMonthDetails(date = new Date()) {

    const year = date.getFullYear();

    const month = date.getMonth();

    const currentDay = date.getDate();


    // Number of days in the current month

    const daysInMonth = new Date(
        year,
        month + 1,
        0
    ).getDate();


    // Include today in the remaining days

    const daysRemaining =
        daysInMonth - currentDay + 1;


    const nextMonth = new Date(
        year,
        month + 1,
        1
    );


    return {

        currentDay: currentDay,

        daysInMonth: daysInMonth,

        daysRemaining: daysRemaining,

        currentMonthName: date.toLocaleDateString(
            "en-CA",
            {
                month: "long",
                year: "numeric"
            }
        ),

        nextMonthName: nextMonth.toLocaleDateString(
            "en-CA",
            {
                month: "long",
                year: "numeric"
            }
        )

    };

}


function calculateProratedAllowance(
    allowance,
    date = new Date()
) {

    const details = getAllowanceMonthDetails(date);

    return Math.round(
        allowance *
        details.daysRemaining /
        details.daysInMonth
    );

}

function parseAllowanceInput(value) {

    const cleanedValue = value.trim().replace(/^\$/, "");


    // Reject invalid or incomplete amounts

    if (!/^\d+(\.\d{1,2})?$/.test(cleanedValue)) {

        return null;

    }


    const amount = Number(cleanedValue);


    // Validate allowance range

    if (
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > 999999999
    ) {

        return null;

    }


    // Convert dollars to cents

    return Math.round(amount * 100);

}

function updateAllowanceForm() {

    const category = getSelectedDailyCategory();

    const saveButton = document.getElementById(
        "saveAllowanceButton"
    );

    saveButton.disabled = true;

    if (!category) return false;


    const input = document.getElementById(
        "regularAllowanceInput"
    );

    const customInput = document.getElementById(
        "customAllowanceInput"
    );

    const message = document.getElementById(
        "allowanceValidationMessage"
    );

    const currentMonthPanel = document.getElementById(
        "allowanceCurrentMonthPanel"
    );

    const schedulePanel = document.getElementById(
        "allowanceSchedulePanel"
    );

    const previewPanel = document.getElementById(
        "allowancePreviewPanel"
    );

    const customWrapper = document.getElementById(
        "customAllowanceWrapper"
    );


    const value = input.value.trim();

    const allowance = parseAllowanceInput(value);

    const details = getAllowanceMonthDetails();


    // Reset validation and panel visibility

    message.textContent = "";

    input.classList.remove("allowanceInputInvalid");

    customInput.classList.remove("allowanceInputInvalid");

    currentMonthPanel.hidden = true;

    schedulePanel.hidden = true;

    previewPanel.hidden = true;

    customWrapper.hidden = true;


    // Validate regular allowance

    if (value === "") return false;


    if (allowance === null) {

        message.textContent =
            "Enter a valid allowance with up to two decimal places.";

        input.classList.add("allowanceInputInvalid");

        return false;

    }


    let currentMonthAllowance = allowance;


    // =====================================
    // FIRST-TIME ALLOWANCE
    // =====================================

    if (category.monthlyAllowance === null) {

        if (details.currentDay > 1) {

            currentMonthPanel.hidden = false;


            document.getElementById(
                "allowanceCurrentMonthTitle"
            ).textContent =
                details.currentMonthName + " Allowance";


            document.getElementById(
                "allowanceDaysRemaining"
            ).textContent =
                details.daysRemaining +
                " of " +
                details.daysInMonth +
                " days remaining";


            const proratedAllowance =
                calculateProratedAllowance(allowance);


            document.getElementById(
                "proratedAllowanceAmount"
            ).textContent =
                formatCurrency(proratedAllowance);


            document.getElementById(
                "fullAllowanceAmount"
            ).textContent =
                formatCurrency(allowance);


            const choice = document.querySelector(
                'input[name="initialAllowanceChoice"]:checked'
            )?.value || "prorated";


            if (choice === "prorated") {

                currentMonthAllowance = proratedAllowance;

            }


            if (choice === "custom") {

                customWrapper.hidden = false;

                const customAllowance =
                    parseAllowanceInput(customInput.value);


                if (customAllowance === null) {

                    if (customInput.value.trim() !== "") {

                        message.textContent =
                            "Enter a valid custom allowance.";

                        customInput.classList.add(
                            "allowanceInputInvalid"
                        );

                    }

                    return false;

                }


                currentMonthAllowance = customAllowance;

            }

        }

    }


    // =====================================
    // EXISTING ALLOWANCE
    // =====================================

    else {

        schedulePanel.hidden = false;


        const scheduleChoice = document.querySelector(
            'input[name="allowanceScheduleChoice"]:checked'
        )?.value || "nextMonth";


        if (scheduleChoice === "nextMonth") {

            currentMonthAllowance =
                getApplicableDailyAllowance(category.id);

        }

    }


    // =====================================
    // ALLOWANCE PREVIEW
    // =====================================

    previewPanel.hidden = false;


    document.getElementById(
        "allowancePreviewCurrentMonth"
    ).textContent = details.currentMonthName;


    document.getElementById(
        "allowancePreviewCurrentAmount"
    ).textContent =
        formatCurrency(currentMonthAllowance);


    document.getElementById(
        "allowancePreviewNextMonth"
    ).textContent =
        details.nextMonthName + " onward";


    document.getElementById(
        "allowancePreviewNextAmount"
    ).textContent = formatCurrency(allowance);


    // Enable saving

    saveButton.disabled = false;


    return {

        regularAllowance: allowance,

        currentMonthAllowance: currentMonthAllowance

    };

}

function saveAllowanceChanges() {

    const category = getSelectedDailyCategory();

    if (!category) return;


    // Process any outstanding month transitions
    // before changing the regular allowance

    processDailyMonthlyTransition();


    // Validate and retrieve the allowance values

    const allowanceData = updateAllowanceForm();

    if (!allowanceData) return;


    const currentMonth = getLocalMonthKey();


    // Store the regular recurring allowance

    category.monthlyAllowance =
        allowanceData.regularAllowance;


    // Store the actual current-month allowance

    if (!dailyAllowanceHistory[currentMonth]) {

        dailyAllowanceHistory[currentMonth] = {};

    }


    dailyAllowanceHistory[currentMonth][category.id] = {

        name: category.name,

        allowance: allowanceData.currentMonthAllowance

    };


    // Save both storage objects

    saveDailyCategories();

    saveDailyAllowanceHistory();


    // Refresh the interface

    renderDailyCategories();

    closeAllowanceScreen();

}

function formatAllowanceInput() {

    const input = document.getElementById(
        "regularAllowanceInput"
    );

    const allowance = parseAllowanceInput(input.value);


    if (allowance === null) return;


    input.value = (allowance / 100).toFixed(2);


    updateAllowanceForm();

}

function formatCustomAllowanceInput() {

    const input = document.getElementById(
        "customAllowanceInput"
    );

    const allowance = parseAllowanceInput(
        input.value
    );

    if (allowance === null) return;


    input.value = (allowance / 100).toFixed(2);

    updateAllowanceForm();

}

function openAllowanceScreen() {

    const category = getSelectedDailyCategory();

    if (!category) return;


    // Screen title

    document.getElementById(
        "allowanceScreenTitle"
    ).textContent = category.monthlyAllowance === null
        ? "Set Allowance"
        : "Change Allowance";


    // Category name

    document.getElementById(
        "allowanceCategoryName"
    ).textContent = category.name;


    // Populate existing allowance

    document.getElementById(
        "regularAllowanceInput"
    ).value = category.monthlyAllowance === null
        ? ""
        : (category.monthlyAllowance / 100).toFixed(2);


    // Clear previous validation messages

    document.getElementById(
        "allowanceValidationMessage"
    ).textContent = "";


    // Open allowance management screen

   // Reset first-month allowance options

document.querySelector(
    'input[name="initialAllowanceChoice"][value="prorated"]'
).checked = true;

document.querySelector(
    'input[name="allowanceScheduleChoice"][value="nextMonth"]'
).checked = true;


document.getElementById(
    "customAllowanceInput"
).value = "";


// Open and initialize the screen

showScreen("allowanceScreen");

updateAllowanceForm();

}


function closeAllowanceScreen() {

    updateDailyCategoryScreen();

    showScreen("dailyCategoryScreen");

}

function setDailyAllowance() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const currentAllowance =
        category.monthlyAllowance === null
            ? ""
            : (category.monthlyAllowance / 100).toFixed(2);

    const input = prompt(
        "Enter monthly spending allowance:",
        currentAllowance
    );

    if (input === null) return;

    const cleanedInput = input.trim().replace(/^\$/, "");

    if (!/^\d+(\.\d{1,2})?$/.test(cleanedInput)) {

        alert("Please enter a valid amount.");

        return;

    }

    const allowance = Number(cleanedInput);

    if (!Number.isFinite(allowance) ||
        allowance < 0 ||
        allowance > 999999999) {

        alert("Please enter a valid amount.");

        return;

    }

    processDailyMonthlyTransition();
    category.monthlyAllowance =
        Math.round(allowance * 100);

    saveDailyCategories();

    recordDailyAllowance(category);

    updateDailyCategoryScreen();

    renderDailyCategories();

}

function addPurchaseOption() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    if (category.purchaseOptions.length >=
        MAX_PURCHASE_OPTIONS) {

        return;

    }

    const input = prompt("Enter purchase option name:");

    if (input === null) return;

    const optionName = input.trim();

    if (optionName === "") return;

    const price = promptPurchasePrice(
        `Enter price for "${optionName}":`
    );

    if (price === null) return;

    category.purchaseOptions.push({
        id: crypto.randomUUID(),
        name: optionName,
        price: price
    });

    saveDailyCategories();

    updateDailyCategoryScreen();

}

function undoDailyPurchase() {

    checkDailyDateTransition();

    const category = getSelectedDailyCategory();

    if (!category) return;

    const dateKey = getLocalDateKey();

    const activity = getDailyCategoryActivity(
        category.id,
        dateKey
    );

    if (!activity ||
        activity.purchases.length === 0) {

        return;

    }


    // Remove the most recent purchase

    activity.purchases.pop();


    // Remove empty activity records

    if (activity.purchases.length === 0 &&
        !activity.noSpend) {

        delete dailyActivity[dateKey][category.id];

        if (Object.keys(dailyActivity[dateKey]).length === 0) {

            delete dailyActivity[dateKey];

        }

    }


    // Save and refresh

    saveDailyActivity();

    updateDailyCategoryScreen();

    renderDailyCategories();

}

function recordDailyAllowance(category) {

    const monthKey = getLocalMonthKey();

    if (!dailyAllowanceHistory[monthKey]) {

        dailyAllowanceHistory[monthKey] = {};

    }

    dailyAllowanceHistory[monthKey][category.id] = {
        name: category.name,
        allowance: category.monthlyAllowance
    };

    saveDailyAllowanceHistory();

}

function promptPurchasePrice(message, currentPrice = null) {

    const defaultValue = currentPrice === null
        ? ""
        : (currentPrice / 100).toFixed(2);

    const input = prompt(message, defaultValue);

    if (input === null) return null;

    const cleanedInput = input.trim().replace(/^\$/, "");

    if (!/^\d+(\.\d{1,2})?$/.test(cleanedInput)) {

        alert("Please enter a valid price.");

        return null;

    }

    const price = Number(cleanedInput);

    if (!Number.isFinite(price) ||
        price <= 0 ||
        price > 999999999) {

        alert("Please enter a price greater than $0.00.");

        return null;

    }

    return Math.round(price * 100);

}

function renderPurchaseOptions() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const list = document.getElementById(
        "dailyPurchaseOptionList"
    );

    list.innerHTML = "";

    category.purchaseOptions.forEach(option => {

        // Row container

        const row = document.createElement("div");

        row.className = "purchaseOptionRow";


        // Purchase button

        const button = document.createElement("button");

        button.className = "purchaseOptionButton";

        button.disabled =
    getApplicableDailyAllowance(category.id) === null ||
    isDailyCategoryLocked(category.id);


        // Purchase name

        const name = document.createElement("span");

        name.className = "purchaseOptionName";

        name.textContent = option.name;


        // Purchase price

        const price = document.createElement("span");

        price.className = "purchaseOptionPrice";

        price.textContent = formatCurrency(option.price);


        // Assemble purchase button

        button.appendChild(name);

        button.appendChild(price);

        button.addEventListener("click", () => {

            recordDailyPurchase(option.id);

        });


        // Settings button

        const settingsButton =
            document.createElement("button");

        settingsButton.className =
            "purchaseOptionSettings";

        settingsButton.textContent = "⚙";

        settingsButton.setAttribute(
            "aria-label",
            `Manage ${option.name}`
        );

        settingsButton.addEventListener("click", () => {

            managePurchaseOption(option.id);

        });


        // Assemble row

        row.appendChild(button);

        row.appendChild(settingsButton);

        list.appendChild(row);

    });

    updatePurchaseOptionCount();

    document.getElementById(
    "dailyAllowanceRequiredMessage"
).hidden = getApplicableDailyAllowance(category.id) !== null;

}

function updatePurchaseOptionCount() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const count = category.purchaseOptions.length;

    const countDisplay = document.getElementById(
        "purchaseOptionCount"
    );

    const addButton = document.getElementById(
        "addPurchaseOptionButton"
    );

    const limitReached = count >= MAX_PURCHASE_OPTIONS;

    countDisplay.textContent =
        `${count}/${MAX_PURCHASE_OPTIONS}`;

    countDisplay.classList.toggle(
        "limitReached",
        limitReached
    );

    addButton.disabled = limitReached;

    addButton.textContent = limitReached
        ? "Purchase Option Limit Reached"
        : "+ Add Purchase Option";

}

function managePurchaseOption(optionId) {

    selectedPurchaseOptionId = optionId;

    const option = getSelectedPurchaseOption();

    if (!option) {

        selectedPurchaseOptionId = null;

        return;

    }

    updatePurchaseOptionScreen();

    showScreen("purchaseOptionScreen");

}

function renamePurchaseOption(optionId) {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const option = category.purchaseOptions.find(
        item => item.id === optionId
    );

    if (!option) return;

    const input = prompt(
        "Rename purchase option:",
        option.name
    );

    if (input === null) return;

    const newName = input.trim();

    if (newName === "") return;

    option.name = newName;

saveDailyCategories();

updateDailyCategoryScreen();

updatePurchaseOptionScreen();

}

function changePurchaseOptionPrice(optionId) {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const option = category.purchaseOptions.find(
        item => item.id === optionId
    );

    if (!option) return;

    const price = promptPurchasePrice(
        `Enter new price for "${option.name}":`,
        option.price
    );

    if (price === null) return;

    option.price = price;

saveDailyCategories();

updateDailyCategoryScreen();

updatePurchaseOptionScreen();

}

function deletePurchaseOption(optionId) {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const option = category.purchaseOptions.find(
        item => item.id === optionId
    );

    if (!option) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${option.name}"?\n\n` +
        "Previously recorded purchases will not be affected."
    );

    if (!confirmed) return;


    // Remove the purchase option

    category.purchaseOptions =
        category.purchaseOptions.filter(
            item => item.id !== optionId
        );


    // Save changes

    saveDailyCategories();


    // Return to the category screen

    closePurchaseOptionScreen();

}

function recordDailyPurchase(optionId) {

    checkDailyDateTransition();

    const category = getSelectedDailyCategory();

    if (!category) return;


    // Require a monthly allowance

    if (getApplicableDailyAllowance(category.id) === null) {

        alert("Set a monthly allowance first.");

        return;

    }


    // Find the selected purchase option

    const option = category.purchaseOptions.find(
        item => item.id === optionId
    );

    if (!option) return;


    // Get today's activity

    const dateKey = getLocalDateKey();

    const activity = getDailyCategoryActivity(
        category.id,
        dateKey,
        true
    );


    // Prevent purchases on locked no-spend days

    if (activity.noSpend) return;


    // Record the purchase

    activity.purchases.push({
        id: crypto.randomUUID(),
        optionId: option.id,
        name: option.name,
        price: option.price,
        timestamp: new Date().toISOString()
    });


    // Save and refresh

    saveDailyActivity();

    updateDailyCategoryScreen();

    renderDailyCategories();

}

function getDailyCategoryActivity(
    categoryId,
    dateKey = getLocalDateKey(),
    create = false
) {

    if (!dailyActivity[dateKey]) {

        if (!create) return null;

        dailyActivity[dateKey] = {};

    }

    if (!dailyActivity[dateKey][categoryId]) {

        if (!create) return null;

        const category = dailyCategories.find(
            item => item.id === categoryId
        );

        dailyActivity[dateKey][categoryId] = {
            categoryName: category?.name || "",
            noSpend: false,
            purchases: []
        };

    }

    return dailyActivity[dateKey][categoryId];

}

function updateDailyTodaySpending() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const activity = getDailyCategoryActivity(
        category.id
    );

    const purchases = activity?.purchases || [];

    const total = purchases.reduce(
        (sum, purchase) => sum + purchase.price,
        0
    );

    const count = purchases.length;


    // Update today's spending

    document.getElementById(
        "dailyTodaySpent"
    ).textContent = formatCurrency(total);


    // Update purchase count

    const countDisplay = document.getElementById(
    "dailyTodayPurchaseCount"
);

const locked = activity?.noSpend === true;

countDisplay.textContent = locked
    ? "No-Spend Day Completed"
    : `${count} ${count === 1 ? "purchase" : "purchases"} today`;

countDisplay.classList.toggle(
    "noSpendSuccess",
    locked
);


    // Update Undo button

    document.getElementById(
        "undoDailyPurchaseButton"
    ).disabled = count === 0;

}

function getDailyMonthlySpending(
    categoryId,
    monthKey = getLocalMonthKey()
) {

    let total = 0;

    Object.entries(dailyActivity).forEach(
        ([dateKey, categories]) => {

            if (!dateKey.startsWith(monthKey + "-")) {
                return;
            }

            const activity = categories[categoryId];

            if (!activity) return;

            activity.purchases.forEach(purchase => {

                total += purchase.price;

            });

        }
    );

    return total;

}

function updateDailyMonthlyBudget() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const applicableAllowance =
    getApplicableDailyAllowance(category.id);

    const allowance = applicableAllowance;

    const spent = getDailyMonthlySpending(category.id);

    const spentDisplay = document.getElementById(
        "dailyMonthlySpent"
    );

    const remainingDisplay = document.getElementById(
        "dailyMonthlyRemaining"
    );

    const remainingLabel = document.getElementById(
        "dailyRemainingLabel"
    );

    const progressFill = document.getElementById(
        "dailyBudgetProgressFill"
    );


    // Display monthly spending

    spentDisplay.textContent = formatCurrency(spent);


    // Reset previous budget styling

    remainingDisplay.classList.remove(
        "budgetRemaining",
        "budgetReached",
        "budgetExceeded",
        "budgetUnset"
    );

    progressFill.classList.remove(
        "budgetProgressGreen",
        "budgetProgressYellow",
        "budgetProgressRed"
    );


    // No allowance established

    if (allowance === null) {

        remainingLabel.textContent = "Remaining";

        remainingDisplay.textContent = "--";

        remainingDisplay.classList.add("budgetUnset");

        progressFill.style.width = "0%";

        return;

    }


    // Calculate remaining allowance

    const remaining = allowance - spent;


    // Calculate progress percentage

    const percentage = allowance === 0
        ? (spent > 0 ? 100 : 0)
        : (spent / allowance) * 100;

    progressFill.style.width =
        `${Math.min(percentage, 100)}%`;


    // Over budget

    if (remaining < 0) {

        remainingLabel.textContent = "Over Budget";

        remainingDisplay.textContent =
            formatCurrency(Math.abs(remaining));

        remainingDisplay.classList.add("budgetExceeded");

        progressFill.classList.add("budgetProgressRed");

    }


    // Allowance fully spent

    else if (remaining === 0) {

        remainingLabel.textContent = "Remaining";

        remainingDisplay.textContent = "$0.00";

        remainingDisplay.classList.add("budgetReached");

        progressFill.classList.add("budgetProgressYellow");

    }


    // Within budget

    else {

        remainingLabel.textContent = "Remaining";

        remainingDisplay.textContent =
            formatCurrency(remaining);

        remainingDisplay.classList.add("budgetRemaining");

        progressFill.classList.add(
            percentage >= 75
                ? "budgetProgressYellow"
                : "budgetProgressGreen"
        );

    }

}

function isDailyCategoryLocked(categoryId) {

    const activity = getDailyCategoryActivity(
        categoryId
    );

    return activity?.noSpend === true;

}

function toggleDailyNoSpend() {

    checkDailyDateTransition();

    const category = getSelectedDailyCategory();

    if (!category) return;

    const dateKey = getLocalDateKey();

    const existingActivity = getDailyCategoryActivity(
        category.id,
        dateKey
    );


    // Undo an existing no-spend declaration

    if (existingActivity?.noSpend) {

        existingActivity.noSpend = false;

        if (existingActivity.purchases.length === 0) {

            delete dailyActivity[dateKey][category.id];

            if (Object.keys(dailyActivity[dateKey]).length === 0) {

                delete dailyActivity[dateKey];

            }

        }

        saveDailyActivity();

        updateDailyCategoryScreen();

        renderDailyCategories();

        return;

    }


    // Require a monthly allowance

    if (getApplicableDailyAllowance(category.id) === null) return;


    // Require at least one valid purchase option

    const hasValidOption = category.purchaseOptions.some(
        option => Number.isInteger(option.price) &&
                  option.price > 0
    );

    if (!hasValidOption) return;


    // Prevent declaration if purchases exist

    if (existingActivity?.purchases.length > 0) {

        return;

    }


    // Declare a no-spend day

    const activity = getDailyCategoryActivity(
        category.id,
        dateKey,
        true
    );

    activity.noSpend = true;


    // Save and refresh

    saveDailyActivity();

    updateDailyCategoryScreen();

    renderDailyCategories();

}

function updateDailyNoSpendSection() {

    const category = getSelectedDailyCategory();

    if (!category) return;

    const section = document.getElementById(
        "dailyNoSpendSection"
    );

    const button = document.getElementById(
        "dailyNoSpendButton"
    );

    const message = document.getElementById(
        "dailyNoSpendMessage"
    );

    const activity = getDailyCategoryActivity(
        category.id
    );

    const purchaseCount = activity?.purchases.length || 0;

    const locked = activity?.noSpend === true;

    const hasValidOption = category.purchaseOptions.some(
        option => Number.isInteger(option.price) &&
                  option.price > 0
    );


    // Determine whether the section should appear

    section.hidden = !locked && (
        getApplicableDailyAllowance(category.id) === null ||
        !hasValidOption
    );


    // Reset previous styling

    button.classList.remove("noSpendActive");

    message.classList.remove("noSpendSuccess");


    // No-spend day already declared

    if (locked) {

        button.textContent = "Undo No-Spend Day";

        button.disabled = false;

        button.classList.add("noSpendActive");

        message.textContent =
            "No purchases recorded today. Purchase buttons are locked.";

        message.classList.add("noSpendSuccess");

    }


    // Purchases have already been made

    else if (purchaseCount > 0) {

        button.textContent = "No Purchases Today";

        button.disabled = true;

        message.textContent =
            "You have already recorded purchases today.";

    }


    // No purchases made today

    else {

        button.textContent = "No Purchases Today";

        button.disabled = false;

        message.textContent =
            "Declare today as a no-spend day.";

    }

}

function getNextMonthKey(monthKey) {

    const [year, month] = monthKey
        .split("-")
        .map(Number);

    const nextMonth = new Date(year, month, 1);

    return getLocalMonthKey(nextMonth);

}

function createMonthlyAllowanceSnapshot(monthKey) {

    if (!dailyAllowanceHistory[monthKey]) {

        dailyAllowanceHistory[monthKey] = {};

    }

    dailyCategories.forEach(category => {

        if (category.monthlyAllowance === null) {
            return;
        }

        if (!Object.prototype.hasOwnProperty.call(
            dailyAllowanceHistory[monthKey],
            category.id
        )) {

            dailyAllowanceHistory[monthKey][category.id] = {
                name: category.name,
                allowance: category.monthlyAllowance
            };

        }

    });

}

function processDailyMonthlyTransition() {

    const currentMonth = getLocalMonthKey();


    // First-time initialization

    if (!lastProcessedAllowanceMonth) {

        createMonthlyAllowanceSnapshot(currentMonth);

        lastProcessedAllowanceMonth = currentMonth;

    }


    // Process any missed months

    else if (lastProcessedAllowanceMonth < currentMonth) {

        let monthKey = getNextMonthKey(
            lastProcessedAllowanceMonth
        );

        while (monthKey <= currentMonth) {

            createMonthlyAllowanceSnapshot(monthKey);

            monthKey = getNextMonthKey(monthKey);

        }

        lastProcessedAllowanceMonth = currentMonth;

    }


    // Ensure the current month's allowances exist

    createMonthlyAllowanceSnapshot(currentMonth);


    // Save everything

    saveDailyAllowanceHistory();

    localStorage.setItem(
        "lastProcessedAllowanceMonth",
        lastProcessedAllowanceMonth
    );

}

function checkDailyDateTransition() {

    const currentDate = getLocalDateKey();

    const currentMonth = getLocalMonthKey();

    const dateChanged =
        currentDate !== lastDailyDateKey;

    const monthChanged =
        currentMonth !== lastDailyMonthKey;


    // Nothing has changed

    if (!dateChanged && !monthChanged) {

        return;

    }


    // Process monthly transitions

    if (monthChanged) {

        processDailyMonthlyTransition();

    }


    // Update tracked dates

    lastDailyDateKey = currentDate;

    lastDailyMonthKey = currentMonth;


    // Refresh the Daily Expenses menu

    renderDailyCategories();


    // Refresh the selected category

    if (getSelectedDailyCategory()) {

        updateDailyCategoryScreen();

    }

if (
    document.getElementById("calendarScreen")
        .classList.contains("active")
) {

    renderCalendar();

    renderCalendarDayDetails(selectedCalendarDate);

}

}

function getSelectedPurchaseOption() {

    const category = getSelectedDailyCategory();

    if (!category) return null;

    return category.purchaseOptions.find(
        option => option.id === selectedPurchaseOptionId
    ) || null;

}

function updatePurchaseOptionScreen() {

    const category = getSelectedDailyCategory();

    const option = getSelectedPurchaseOption();

    if (!category || !option) return;


    // Purchase option name

    document.getElementById(
        "purchaseOptionTitle"
    ).textContent = option.name;


    // Parent category name

    document.getElementById(
        "purchaseOptionCategoryName"
    ).textContent = category.name;


    // Purchase price

    document.getElementById(
        "managedPurchasePrice"
    ).textContent = formatCurrency(option.price);

}

function closePurchaseOptionScreen() {

    selectedPurchaseOptionId = null;

    updateDailyCategoryScreen();

    showScreen("dailyCategoryScreen");

}

function toggleGlobalCalendar() {

    const activeScreen =
        document.querySelector(".screen.active");

    if (!activeScreen) return;

    if (activeScreen.id === "calendarScreen") {
        closeGlobalCalendar();
        return;
    }

    previousCalendarScreen = activeScreen.id;

    showScreen("calendarScreen");

returnCalendarToToday();

updateGlobalCalendarButton();
}


function closeGlobalCalendar() {

    showScreen(previousCalendarScreen || "homeScreen");

    previousCalendarScreen = null;

    updateGlobalCalendarButton();
}


function updateGlobalCalendarButton() {

    const button =
        document.getElementById("globalCalendarButton");

    const calendarIsOpen =
        document.getElementById("calendarScreen")
            .classList.contains("active");

    button.classList.toggle(
        "calendarOpen",
        calendarIsOpen
    );

    button.setAttribute(
        "aria-label",
        calendarIsOpen ? "Close Calendar" : "Open Calendar"
    );

    button.title =
        calendarIsOpen ? "Close Calendar" : "Calendar";
}

function saveDailyCategoryHistory() {

    localStorage.setItem(
        "dailyCategoryHistory",
        JSON.stringify(dailyCategoryHistory)
    );
}


function initializeDailyCategoryHistory() {

    dailyCategories.forEach(category => {

        if (dailyCategoryHistory[category.id]) return;

        let earliestDate = getLocalDateKey();

        Object.entries(dailyActivity).forEach(
            ([dateKey, activities]) => {

                if (
                    activities[category.id] &&
                    dateKey < earliestDate
                ) {
                    earliestDate = dateKey;
                }

            }
        );

        dailyCategoryHistory[category.id] = {
            name: category.name,
            createdDate: earliestDate,
            deletedDate: null
        };

    });

    saveDailyCategoryHistory();
}

function getCalendarApplicableCategories(dateKey) {

    return Object.entries(dailyCategoryHistory)
        .filter(([categoryId, history]) => {

            const alreadyCreated =
                history.createdDate <= dateKey;

            const notYetDeleted =
                !history.deletedDate ||
                history.deletedDate > dateKey;

            return alreadyCreated && notYetDeleted;

        })
        .map(([categoryId]) => categoryId);
}


function getCalendarDayStatus(dateKey) {

    const activities = dailyActivity[dateKey] || {};

    const records = Object.entries(activities);

    const hasPurchases = records.some(
        ([categoryId, activity]) =>
            activity.purchases.length > 0
    );


    // Evaluate spending days

    if (hasPurchases) {

        let hasMilestone = false;

        for (const [categoryId, activity] of records) {

            if (activity.purchases.length === 0) {
                continue;
            }

            const result = getCalendarBudgetMilestone(
                categoryId,
                dateKey
            );


            // Red takes priority over everything

            if (result === "warning") {
                return "calendarWarning";
            }


            // Remember yellow milestones

            if (result === "milestone") {
                hasMilestone = true;
            }

        }


        // Yellow if any category crossed a milestone

        if (hasMilestone) {
            return "calendarPartial";
        }


        // Otherwise, normal spending is green

        return "calendarSpending";
    }


    // Evaluate no-spend days

    const applicableCategories =
        getCalendarApplicableCategories(dateKey);

    const noSpendDeclared = records.some(
        ([categoryId, activity]) =>
            activity.noSpend === true
    );

    const allCategoriesCompleted =
        applicableCategories.length > 0 &&
        applicableCategories.every(categoryId => {

            return activities[categoryId]?.noSpend === true;

        });


    // Gold: Completed no-spend day

    if (noSpendDeclared && allCategoriesCompleted) {
        return "calendarNoSpend";
    }


    // Grey: Nothing or only partially recorded

    return "calendarUnrecorded";
}

function renderCalendar() {

    const grid =
        document.getElementById("calendarGrid");

    const title =
        document.getElementById("calendarMonthTitle");

    grid.innerHTML = "";

    const firstDay = new Date(
        calendarYear,
        calendarMonth,
        1
    );

    title.textContent = firstDay.toLocaleDateString(
        "en-CA",
        {
            month: "long",
            year: "numeric"
        }
    );

    const startingWeekday = firstDay.getDay();

    const daysInMonth = new Date(
        calendarYear,
        calendarMonth + 1,
        0
    ).getDate();

    const todayKey = getLocalDateKey();


    // Empty spaces before the first day

    for (let i = 0; i < startingWeekday; i++) {

        const emptyCell = document.createElement("div");

        emptyCell.className = "calendarEmptyCell";

        grid.appendChild(emptyCell);
    }


    // Create the calendar dates

    for (let day = 1; day <= daysInMonth; day++) {

        const date = new Date(
            calendarYear,
            calendarMonth,
            day
        );

        const dateKey = getLocalDateKey(date);

        const button = document.createElement("button");

       button.className = "calendarDay";

const dayStatus = getCalendarDayStatus(dateKey);

button.classList.add(dayStatus);


// Add crown to completed no-spend days

if (dayStatus === "calendarNoSpend") {

    const crown = document.createElement("span");

    crown.className = "calendarDayCrown";

    crown.textContent = "👑";

    crown.setAttribute("aria-hidden", "true");

    button.appendChild(crown);
}


// Add the date number

const dayNumber = document.createElement("span");

dayNumber.className = "calendarDayNumber";

dayNumber.textContent = day;

button.appendChild(dayNumber);

        if (dateKey === todayKey) {
            button.classList.add("calendarToday");
        }

        if (dateKey === selectedCalendarDate) {
            button.classList.add("calendarSelected");
        }

        if (dateKey > todayKey) {
            button.classList.add("calendarFuture");
        }

        button.setAttribute(
            "aria-label",
            date.toLocaleDateString("en-CA", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric"
            })
        );

        button.addEventListener("click", () => {

            selectCalendarDay(dateKey);

        });

        grid.appendChild(button);
    }

    renderCalendarMonthlySummary();

}

function changeCalendarMonth(direction) {

    const newMonth = new Date(
        calendarYear,
        calendarMonth + direction,
        1
    );

    calendarYear = newMonth.getFullYear();

    calendarMonth = newMonth.getMonth();

    selectedCalendarDate = null;

    renderCalendarDayDetails(null);

    renderCalendar();
}


function returnCalendarToToday() {

    const today = new Date();

    calendarYear = today.getFullYear();

    calendarMonth = today.getMonth();

    selectCalendarDay(getLocalDateKey(today));
}


function selectCalendarDay(dateKey) {

    selectedCalendarDate = dateKey;

    renderCalendar();

    renderCalendarDayDetails(dateKey);

}

function getCalendarSpendingBeforeDate(categoryId, dateKey) {

    const monthKey = dateKey.slice(0, 7);

    let total = 0;

    Object.entries(dailyActivity).forEach(
        ([activityDate, categories]) => {

            if (!activityDate.startsWith(monthKey + "-")) {
                return;
            }

            if (activityDate >= dateKey) {
                return;
            }

            const activity = categories[categoryId];

            if (!activity) return;

            activity.purchases.forEach(purchase => {
                total += purchase.price;
            });

        }
    );

    return total;
}

function getCalendarMonthlyAllowance(categoryId, dateKey) {

    const monthKey = dateKey.slice(0, 7);

    return getApplicableDailyAllowance(
        categoryId,
        monthKey
    );

}

function getCalendarBudgetMilestone(categoryId, dateKey) {

    const activity = dailyActivity[dateKey]?.[categoryId];

    if (!activity || activity.purchases.length === 0) {
        return null;
    }

    const allowance =
        getCalendarMonthlyAllowance(categoryId, dateKey);

    if (allowance === null) {
        return null;
    }

    const previousSpending =
        getCalendarSpendingBeforeDate(categoryId, dateKey);

    const dailySpending = activity.purchases.reduce(
        (total, purchase) => total + purchase.price,
        0
    );

    const newSpending = previousSpending + dailySpending;


    // Any spending against a zero-dollar allowance

    if (allowance === 0) {
        return newSpending > 0 ? "warning" : null;
    }


    // Calculate allowance percentages

    const previousPercentage =
        (previousSpending / allowance) * 100;

    const newPercentage =
        (newSpending / allowance) * 100;


    // Red: 75% or higher

    if (newPercentage >= 75) {
        return "warning";
    }


    // Yellow: Crossed the 50% milestone

    if (
        previousPercentage < 50 &&
        newPercentage >= 50
    ) {
        return "milestone";
    }


    // Yellow: Crossed the 25% milestone

    if (
        previousPercentage < 25 &&
        newPercentage >= 25
    ) {
        return "milestone";
    }


    // Green: Normal spending

    return "normal";
}

function devResetCalendarDay(dateKey) {

    if (!dailyActivity[dateKey]) {
        console.log("No activity found for " + dateKey);
        return;
    }

    const confirmed = confirm(
        "Delete all recorded purchases and no-spend declarations for "
        + dateKey + "?"
    );

    if (!confirmed) return;

    delete dailyActivity[dateKey];

    saveDailyActivity();

    renderDailyCategories();

    if (getSelectedDailyCategory()) {
        updateDailyCategoryScreen();
    }

    renderCalendar();

    renderCalendarDayDetails(selectedCalendarDate);

    console.log("Calendar activity cleared for " + dateKey);
}

function devResetCalendar() {

    const confirmed = confirm(
        "WARNING: This will permanently delete all daily purchase "
        + "history and no-spend declarations.\n\n"
        + "Your categories, allowances and purchase options "
        + "will be preserved.\n\n"
        + "Continue?"
    );

    if (!confirmed) return;

    dailyActivity = {};

    saveDailyActivity();

    renderDailyCategories();

    if (getSelectedDailyCategory()) {
        updateDailyCategoryScreen();
    }

    returnCalendarToToday();

    console.log("All calendar activity has been cleared.");
}

function devResetDailyHistory() {

    const confirmed = confirm(
        "WARNING: This will permanently delete all daily "
        + "spending history, historical allowances and "
        + "deleted category records.\n\n"
        + "Your active categories, current allowances "
        + "and purchase options will be preserved.\n\n"
        + "Continue?"
    );

    if (!confirmed) return;


    // Clear historical data

    dailyActivity = {};

    dailyAllowanceHistory = {};

    dailyCategoryHistory = {};


    // Save cleared history

    saveDailyActivity();

    saveDailyAllowanceHistory();

    saveDailyCategoryHistory();


    // Rebuild history using active categories only

    initializeDailyCategoryHistory();


    // Rebuild current month's allowance records

    const currentMonth = getLocalMonthKey();

    createMonthlyAllowanceSnapshot(currentMonth);

    saveDailyAllowanceHistory();


    // Reset monthly transition tracking

    lastProcessedAllowanceMonth = currentMonth;

    localStorage.setItem(
        "lastProcessedAllowanceMonth",
        currentMonth
    );


    // Refresh the interface

    renderDailyCategories();

    if (getSelectedDailyCategory()) {

        updateDailyCategoryScreen();

    }

    returnCalendarToToday();


    console.log(
        "Daily history successfully reset. "
        + "Active categories and settings preserved."
    );

}

function addCalendarDetailElement(
    parent,
    tag,
    className,
    content
) {

    const element = document.createElement(tag);

    element.className = className;

    element.textContent = content;

    parent.appendChild(element);

    return element;
}

function getCalendarBudgetDescription(categoryId, dateKey) {

    const result =
        getCalendarBudgetMilestone(categoryId, dateKey);

    if (result !== "warning" && result !== "milestone") {
        return null;
    }

    const allowance =
        getCalendarMonthlyAllowance(categoryId, dateKey);

    const previousSpending =
        getCalendarSpendingBeforeDate(categoryId, dateKey);

    const activity =
        dailyActivity[dateKey]?.[categoryId];

    const dailySpending = activity.purchases.reduce(
        (total, purchase) => total + purchase.price,
        0
    );

    const totalSpending =
        previousSpending + dailySpending;


    if (allowance === 0) {

        return {
            type: "warning",
            message: "Spending against a $0.00 allowance."
        };
    }


    const percentage =
        (totalSpending / allowance) * 100;

    const previousPercentage =
        (previousSpending / allowance) * 100;

    let message;


    if (percentage > 100) {

        message = "Monthly allowance exceeded.";

    } else if (percentage === 100) {

        message = "100% of monthly allowance used.";

    } else if (percentage >= 75) {

        message =
            percentage.toFixed(1)
            + "% of monthly allowance used.";

    } else if (
        previousPercentage < 50 &&
        percentage >= 50
    ) {

        message = "50% allowance milestone reached!";

    } else {

        message = "25% allowance milestone reached!";
    }


    return {
        type: result,
        message: message,
        summary:
            formatCurrency(totalSpending)
            + " / "
            + formatCurrency(allowance)
    };
}

function renderCalendarDayDetails(dateKey) {

    const panel =
        document.getElementById("calendarDayDetails");

    panel.innerHTML = "";


    // No date selected

    if (!dateKey) {

        panel.textContent =
            "Select a day to view its activity.";

        return;
    }


    // Display selected date

    const [year, month, day] =
        dateKey.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    addCalendarDetailElement(
        panel,
        "div",
        "calendarDetailsDate",
        date.toLocaleDateString("en-CA", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        })
    );


    // Future date

    if (dateKey > getLocalDateKey()) {

        addCalendarDetailElement(
            panel,
            "h2",
            "calendarDetailsHeading",
            "Future Date"
        );

        addCalendarDetailElement(
            panel,
            "p",
            "calendarDetailsMessage",
            "This day hasn't happened yet."
        );

        return;
    }


    const activities = dailyActivity[dateKey] || {};

    const status = getCalendarDayStatus(dateKey);

    const records = Object.values(activities);

    const hasActivity = records.some(activity =>
        activity.noSpend === true ||
        activity.purchases.length > 0
    );


    // Calculate total daily spending

    const totalSpending = records.reduce(
        (total, activity) => {

            return total + activity.purchases.reduce(
                (subtotal, purchase) =>
                    subtotal + purchase.price,
                0
            );

        },
        0
    );


    // Completely unrecorded day

    if (!hasActivity) {

        addCalendarDetailElement(
            panel,
            "h2",
            "calendarDetailsHeading",
            "No Activity Recorded"
        );

        addCalendarDetailElement(
            panel,
            "p",
            "calendarDetailsMessage",
            "No purchases or no-spend declarations "
            + "were recorded for this day."
        );

        return;
    }


    // Determine heading and message

    let heading = "Daily Spending";
    let headingClass = "calendarDetailsHeading";
    let message = "";


    if (status === "calendarNoSpend") {

        addCalendarDetailElement(
            panel,
            "div",
            "calendarDetailsCrown",
            "👑"
        );

        heading = "Buck Yeah!";

        headingClass += " calendarGoldText";

        message =
            "Not a single dollar spent across your "
            + "daily expense categories. "
            + "Keep that money in your pocket!";

    } else if (status === "calendarWarning") {

        heading = "Budget Warning";

        headingClass += " calendarRedText";

        message =
            "At least one category has reached "
            + "75% or more of its monthly allowance.";

    } else if (status === "calendarPartial") {

        heading = "Budget Milestone";

        headingClass += " calendarYellowText";

        message =
            "At least one category has reached "
            + "a new monthly allowance milestone.";

    } else if (status === "calendarSpending") {

        message =
            "Spending recorded without reaching "
            + "a new budget milestone or warning.";

    } else {

        heading = "Partially Recorded";

        message =
            "Some categories declared no purchases, "
            + "but others remain unrecorded.";
    }


    addCalendarDetailElement(
        panel,
        "h2",
        headingClass,
        heading
    );

    addCalendarDetailElement(
        panel,
        "div",
        "calendarDetailsTotal",
        formatCurrency(totalSpending)
    );

    addCalendarDetailElement(
        panel,
        "div",
        "calendarDetailsTotalLabel",
        "Total Recorded Daily Spending"
    );

    addCalendarDetailElement(
        panel,
        "p",
        "calendarDetailsMessage",
        message
    );


    // Include applicable and historically recorded categories

    const categoryIds = new Set([
        ...getCalendarApplicableCategories(dateKey),
        ...Object.keys(activities)
    ]);


    // Create category breakdowns

    categoryIds.forEach(categoryId => {

        const activity = activities[categoryId];

        const history =
            dailyCategoryHistory[categoryId];

        const currentCategory = dailyCategories.find(
            category => category.id === categoryId
        );

        const categoryName =
            activity?.categoryName ||
            history?.name ||
            currentCategory?.name ||
            "Unknown Category";

        const purchases = activity?.purchases || [];

        const categoryTotal = purchases.reduce(
            (total, purchase) => total + purchase.price,
            0
        );


        const categoryPanel = document.createElement("div");

        categoryPanel.className =
            "calendarDetailsCategory";

        panel.appendChild(categoryPanel);


        // Category name and subtotal

        const header = document.createElement("div");

        header.className = "calendarDetailsCategoryHeader";

        categoryPanel.appendChild(header);

        addCalendarDetailElement(
            header,
            "span",
            "calendarDetailsCategoryName",
            categoryName
        );

        const isNoSpend = activity?.noSpend === true;

        const isUnrecorded =
            !isNoSpend && purchases.length === 0;

        addCalendarDetailElement(
            header,
            "span",
            "calendarDetailsCategoryTotal"
            + (isNoSpend ? " calendarGreenText" : "")
            + (isUnrecorded ? " calendarMutedText" : ""),
            isUnrecorded
                ? "Unrecorded"
                : formatCurrency(categoryTotal)
        );


        // No-spend confirmation

        if (isNoSpend) {

            addCalendarDetailElement(
                categoryPanel,
                "div",
                "calendarDetailsCategoryStatus calendarGreenText",
                "✓ No purchases declared"
            );
        }


        // Individual purchases

        purchases.forEach(purchase => {

            const row = document.createElement("div");

            row.className = "calendarDetailsPurchase";

            categoryPanel.appendChild(row);

            addCalendarDetailElement(
                row,
                "span",
                "calendarDetailsPurchaseName",
                purchase.name
            );

            addCalendarDetailElement(
                row,
                "span",
                "calendarDetailsPurchasePrice",
                formatCurrency(purchase.price)
            );

        });


        // Budget milestone or warning

        const budgetDescription =
            getCalendarBudgetDescription(categoryId, dateKey);

        if (budgetDescription) {

            const budgetClass =
                budgetDescription.type === "warning"
                    ? "calendarRedText"
                    : "calendarYellowText";

            addCalendarDetailElement(
                categoryPanel,
                "div",
                "calendarDetailsBudgetMessage " + budgetClass,
                budgetDescription.message
            );

            if (budgetDescription.summary) {

                addCalendarDetailElement(
                    categoryPanel,
                    "div",
                    "calendarDetailsBudgetSummary",
                    budgetDescription.summary
                );
            }
        }

    });

}

function getCalendarMonthlySummaryData(monthKey) {

    const allowances =
        dailyAllowanceHistory[monthKey] || {};

    const categoryIds = new Set(
        Object.keys(allowances)
    );


    // Include categories with recorded activity

    Object.entries(dailyActivity).forEach(
        ([dateKey, activities]) => {

            if (!dateKey.startsWith(monthKey + "-")) {
                return;
            }

            Object.keys(activities).forEach(categoryId => {

                categoryIds.add(categoryId);

            });

        }
    );


    // Build category summaries

    const categories = [];

    categoryIds.forEach(categoryId => {

        const snapshot = allowances[categoryId];

        const history =
            dailyCategoryHistory[categoryId];

        const currentCategory = dailyCategories.find(
            category => category.id === categoryId
        );

        const name =
            snapshot?.name ||
            history?.name ||
            currentCategory?.name ||
            "Unknown Category";

        const allowance =
            snapshot?.allowance ?? null;

        const spent = getDailyMonthlySpending(
    categoryId,
    monthKey
);

const isDeleted = Boolean(history?.deletedDate)
    && !currentCategory;


// Exclude deleted categories with no spending

if (isDeleted && spent === 0) {
    return;
}


categories.push({
    id: categoryId,
    name: name,
    allowance: allowance,
    spent: spent,
    isDeleted: isDeleted
});

    });


    // Calculate overall totals

    const totalAllowance = categories.reduce(
        (total, category) =>
            total + (category.allowance ?? 0),
        0
    );

    const totalSpent = categories.reduce(
        (total, category) =>
            total + category.spent,
        0
    );

    const hasMissingAllowances = categories.some(
        category => category.allowance === null
    );

    return {
        categories,
        totalAllowance,
        totalSpent,
        hasMissingAllowances
    };

}

function addCalendarSummaryProgressBar(
    parent,
    spent,
    allowance
) {

    if (allowance === null) return;

    const progress = document.createElement("div");

    progress.className =
        "calendarSummaryProgress";

    const fill = document.createElement("div");

    fill.className =
        "calendarSummaryProgressFill";


    let percentage;

    if (allowance === 0) {

        percentage = spent > 0 ? 100 : 0;

    } else {

        percentage = (spent / allowance) * 100;

    }


    fill.style.width =
        Math.min(100, percentage) + "%";


    if (percentage >= 75) {

        fill.style.backgroundColor = "#b91c1c";

    } else if (percentage >= 50) {

        fill.style.backgroundColor = "#facc15";

    } else {

        fill.style.backgroundColor = "#15803d";

    }


    progress.appendChild(fill);

    parent.appendChild(progress);

}

function renderCalendarMonthlySummary() {

    const panel = document.getElementById(
        "calendarMonthlySummary"
    );

    panel.hidden = !calendarMonthlySummaryExpanded;

    if (!calendarMonthlySummaryExpanded) return;

    panel.innerHTML = "";


    // Determine selected month

    const selectedMonth = new Date(
        calendarYear,
        calendarMonth,
        1
    );

    const monthKey = getLocalMonthKey(selectedMonth);

    const monthName = selectedMonth.toLocaleDateString(
        "en-CA",
        {
            month: "long",
            year: "numeric"
        }
    );


   addCalendarDetailElement(
    panel,
    "h2",
    "calendarSummaryHeading",
    monthName + " Summary"
);


    // Future month

    if (monthKey > getLocalMonthKey()) {

        addCalendarDetailElement(
            panel,
            "p",
            "calendarDetailsMessage",
            "This month hasn't started yet."
        );

        return;
    }


    const data =
        getCalendarMonthlySummaryData(monthKey);


    // No historical data

    if (data.categories.length === 0) {

        addCalendarDetailElement(
            panel,
            "p",
            "calendarDetailsMessage",
            "No budget or spending records are "
            + "available for this month."
        );

        return;
    }


    // Total monthly allowance

    addCalendarDetailElement(
        panel,
        "div",
        "calendarSummaryLabel",
        data.hasMissingAllowances
            ? "Total Known Monthly Allowance"
            : "Total Monthly Allowance"
    );

    addCalendarDetailElement(
        panel,
        "div",
        "calendarSummaryAllowance",
        formatCurrency(data.totalAllowance)
    );


    // Total spending and remaining balance

    const tallies = document.createElement("div");

    tallies.className = "calendarSummaryTallies";

    panel.appendChild(tallies);


    const spentPanel = document.createElement("div");

    tallies.appendChild(spentPanel);

    addCalendarDetailElement(
        spentPanel,
        "div",
        "calendarSummaryLabel",
        "Total Spent"
    );

    addCalendarDetailElement(
        spentPanel,
        "div",
        "calendarSummaryTallyValue",
        formatCurrency(data.totalSpent)
    );


    const remainingPanel = document.createElement("div");

    tallies.appendChild(remainingPanel);

    const remaining =
        data.totalAllowance - data.totalSpent;


    addCalendarDetailElement(
        remainingPanel,
        "div",
        "calendarSummaryLabel",
        data.hasMissingAllowances
            ? "Remaining"
            : remaining < 0
                ? "Over Budget"
                : "Remaining"
    );

    addCalendarDetailElement(
        remainingPanel,
        "div",
        "calendarSummaryTallyValue " +
        (
            data.hasMissingAllowances
                ? "calendarMutedText"
                : remaining < 0
                    ? "calendarRedText"
                    : "calendarGreenText"
        ),
        data.hasMissingAllowances
            ? "--"
            : formatCurrency(Math.abs(remaining))
    );


    // Overall budget progress

    if (!data.hasMissingAllowances) {

        addCalendarSummaryProgressBar(
            panel,
            data.totalSpent,
            data.totalAllowance
        );

        const percentage =
            data.totalAllowance > 0
                ? (
                    data.totalSpent /
                    data.totalAllowance * 100
                ).toFixed(1) + "% of total allowance used"
                : data.totalSpent > 0
                    ? "Spending against a zero allowance"
                    : "No allowance used";

        addCalendarDetailElement(
            panel,
            "div",
            "calendarSummaryPercentage",
            percentage
        );

    } else {

        addCalendarDetailElement(
            panel,
            "p",
            "calendarDetailsMessage",
            "Some historical allowance information "
            + "is unavailable."
        );

    }


    // Individual category summaries

    data.categories.forEach(category => {

        const categoryPanel =
            document.createElement("div");

        categoryPanel.className =
            "calendarDetailsCategory";

        panel.appendChild(categoryPanel);


        const header = document.createElement("div");

        header.className =
            "calendarDetailsCategoryHeader";

        categoryPanel.appendChild(header);


        addCalendarDetailElement(
    header,
    "span",
    "calendarDetailsCategoryName",
    category.name + (category.isDeleted ? " (Deleted)" : "")
);

        addCalendarDetailElement(
            header,
            "span",
            "calendarDetailsCategoryTotal",
            formatCurrency(category.spent)
            + " / "
            + (
                category.allowance === null
                    ? "Unknown"
                    : formatCurrency(category.allowance)
            )
        );


        if (category.allowance === null) {

            addCalendarDetailElement(
                categoryPanel,
                "div",
                "calendarSummaryPercentage",
                "No historical allowance available."
            );

            return;
        }


        addCalendarSummaryProgressBar(
            categoryPanel,
            category.spent,
            category.allowance
        );


        const balance =
            category.allowance - category.spent;

        const footer = document.createElement("div");

        footer.className =
            "calendarSummaryCategoryFooter";

        categoryPanel.appendChild(footer);


        const percentage =
            category.allowance > 0
                ? (
                    category.spent /
                    category.allowance * 100
                ).toFixed(1) + "% used"
                : category.spent > 0
                    ? "Zero allowance exceeded"
                    : "No allowance used";


        addCalendarDetailElement(
            footer,
            "span",
            "calendarSummaryPercentage",
            percentage
        );

        addCalendarDetailElement(
            footer,
            "span",
            balance < 0
                ? "calendarRedText"
                : "calendarGreenText",
            formatCurrency(Math.abs(balance))
            + (
                balance < 0
                    ? " over budget"
                    : " remaining"
            )
        );

    });

}

function toggleCalendarMonthlySummary() {

    calendarMonthlySummaryExpanded =
        !calendarMonthlySummaryExpanded;

    const button = document.getElementById(
        "calendarMonthlySummaryButton"
    );

    const arrow = document.getElementById(
        "calendarMonthlySummaryArrow"
    );

    arrow.textContent =
        calendarMonthlySummaryExpanded ? "▲" : "▼";

    button.setAttribute(
        "aria-expanded",
        String(calendarMonthlySummaryExpanded)
    );

    renderCalendarMonthlySummary();

}

updateDateTime();

setInterval(updateDateTime, 1000);


renderMonthlyExpenses();

// Initialize Daily Expenses

checkDailyDateTransition();


// Check for date changes every second

setInterval(checkDailyDateTransition, 1000);


// Check when returning to the app

document.addEventListener("visibilitychange", () => {

    if (!document.hidden) {

        checkDailyDateTransition();

    }

});


// Check when the app regains focus

window.addEventListener(
    "focus",
    checkDailyDateTransition
);


// Check when the page is restored

window.addEventListener(
    "pageshow",
    checkDailyDateTransition
);

initializeDailyCategoryHistory();


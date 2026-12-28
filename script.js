function showScreen(screenId) {

    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    document.getElementById(screenId).classList.add("active");

}

let monthlyExpenses = JSON.parse(
    localStorage.getItem("monthlyExpenses") || "[]"
);

let monthlyExpenseHistory = JSON.parse(
    localStorage.getItem("monthlyExpenseHistory") || "{}"
);

let yearlyExpenses = JSON.parse(
    localStorage.getItem("yearlyExpenses") || "[]"
);

let yearlyExpenseHistory = JSON.parse(
    localStorage.getItem("yearlyExpenseHistory") || "{}"
);

let lastProcessedExpenseYear =
    localStorage.getItem("lastProcessedExpenseYear");

let selectedYearlyExpenseIndex = null;

let yearlyPriceFormYear = null;

let yearlyDeleteFormYear = null;

const MAX_YEARLY_EXPENSES = 20;

let lastProcessedExpenseMonth =
    localStorage.getItem("lastProcessedExpenseMonth");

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

let calendarMonthlySSBExpanded = false;

let calendarYearlySummaryExpanded = false;

let calendarYearlyDailyExpanded = false;

let calendarYearlySSBExpanded = false;

let calendarYearlyExpensesExpanded = false;

let selectedCalendarYear = null;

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

function saveMonthlyExpenseHistory() {

    localStorage.setItem(
        "monthlyExpenseHistory",
        JSON.stringify(monthlyExpenseHistory)
    );

}

function getMonthlyExpenseTotal(
    monthKey = getLocalMonthKey()
) {

    const expenses =
        monthlyExpenseHistory[monthKey] || {};

    return Object.values(expenses).reduce(
        (total, expense) =>
            total + (expense.price ?? 0),
        0
    );

}

function getApplicableMonthlyExpensePrice(
    expenseId,
    monthKey = getLocalMonthKey()
) {

    const snapshot =
        monthlyExpenseHistory[monthKey]?.[expenseId];

    return snapshot?.price ?? 0;

}

function createMonthlyExpenseSnapshot(monthKey) {

    // Do not overwrite an existing monthly snapshot.

    if (
        Object.prototype.hasOwnProperty.call(
            monthlyExpenseHistory,
            monthKey
        )
    ) {
        return;
    }


    monthlyExpenseHistory[monthKey] = {};


    monthlyExpenses.forEach(expense => {

        if (expense.price === null) return;


        monthlyExpenseHistory[monthKey][expense.id] = {

            name: expense.name,

            price: expense.price

        };

    });

}

function processMonthlyExpenseTransition() {

    const currentMonth = getLocalMonthKey();


    // First-time initialization.

    if (!lastProcessedExpenseMonth) {

        createMonthlyExpenseSnapshot(currentMonth);

        lastProcessedExpenseMonth = currentMonth;

    }


    // Process any months that have passed.

    else if (lastProcessedExpenseMonth < currentMonth) {

        let monthKey = getNextMonthKey(
            lastProcessedExpenseMonth
        );


        while (monthKey <= currentMonth) {

            createMonthlyExpenseSnapshot(monthKey);

            monthKey = getNextMonthKey(monthKey);

        }


        lastProcessedExpenseMonth = currentMonth;

    }


    // Save the historical records.

    saveMonthlyExpenseHistory();


    localStorage.setItem(
        "lastProcessedExpenseMonth",
        lastProcessedExpenseMonth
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


    // Retrieve the current month's information.

    const currentMonth = getLocalMonthKey();

    const nextMonthName = new Date(
        new Date().getFullYear(),
        new Date().getMonth() + 1,
        1
    ).toLocaleDateString(
        "en-CA",
        { month: "long" }
    );


    monthlyExpenses.forEach((expense, index) => {

        const button = document.createElement("button");

        button.className =
            "expenseButton monthlyExpenseButton";


        // Create the main button row.

        const mainRow = document.createElement("div");

        mainRow.className = "monthlyExpenseMainRow";


        // Expense name.

        const name = document.createElement("span");

        name.className = "monthlyExpenseName";

        name.textContent = expense.name;


        // Retrieve the current month's cost.

        const snapshot =
            monthlyExpenseHistory[currentMonth]?.[expense.id];

        const hasCurrentMonthCost = Boolean(snapshot);

        const currentMonthPrice = snapshot?.price ?? 0;


        // Expense price.

        const price = document.createElement("span");

        price.className = "monthlyExpensePrice";

        price.textContent = expense.price === null
            ? "Not set"
            : formatCurrency(currentMonthPrice);


        // Assemble the main row.

        mainRow.appendChild(name);

        mainRow.appendChild(price);

        button.appendChild(mainRow);


        // Determine whether additional price
        // information is required.

        const hasScheduledChange =
            expense.price !== null &&
            (
                !hasCurrentMonthCost ||
                currentMonthPrice !== expense.price
            );


        // Display the future recurring price.

        if (hasScheduledChange) {

            const scheduledInfo =
                document.createElement("span");

            scheduledInfo.className =
                "monthlyExpenseScheduledInfo";

            scheduledInfo.textContent =
                formatCurrency(expense.price) +
                " starting " +
                nextMonthName;

            button.appendChild(scheduledInfo);

        }


        // Open the individual expense.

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

    const expense = getSelectedMonthlyExpense();

    if (!expense) return;


    // Retrieve the display elements.

    const priceDisplay = document.getElementById(
        "monthlyExpensePrice"
    );

    const priceButton = document.getElementById(
        "setMonthlyPriceButton"
    );

    const priceLabel = document.getElementById(
        "monthlyExpensePriceLabel"
    );

    const regularPriceInfo = document.getElementById(
        "monthlyRegularPriceInfo"
    );

    const regularPriceAmount = document.getElementById(
        "monthlyRegularPriceAmount"
    );

    const effectiveDate = document.getElementById(
        "monthlyRegularPriceEffectiveDate"
    );


    // Reset the display.

    priceLabel.textContent = "Monthly Cost";

    regularPriceInfo.hidden = true;

    regularPriceAmount.textContent = "";

    effectiveDate.textContent = "";


    // Handle unconfigured expenses.

    if (expense.price === null) {

        priceDisplay.textContent = "Not set";

        priceButton.textContent = "Set Price";

        return;

    }


    // Retrieve current and regular monthly costs.

    const currentMonth = getLocalMonthKey();

    const snapshot =
        monthlyExpenseHistory[currentMonth]?.[expense.id];

    const hasCurrentMonthCost = Boolean(snapshot);

    const currentMonthPrice = snapshot?.price ?? 0;

    const regularPrice = expense.price;


    // Display this month's applicable cost.

    priceDisplay.textContent =
        formatCurrency(currentMonthPrice);

    priceButton.textContent = "Change Price";


    // No additional information is needed when
    // the current and regular costs are identical.

    if (
        hasCurrentMonthCost &&
        currentMonthPrice === regularPrice
    ) return;


    // Retrieve the current and upcoming month names.

    const currentMonthName = new Date().toLocaleDateString(
        "en-CA",
        { month: "long" }
    );

    const details = getAllowanceMonthDetails();


    // Display the current month's label.

    priceLabel.textContent =
        currentMonthName + " Cost";


    // Display the future recurring cost.

    regularPriceAmount.textContent =
        "Regular cost: " +
        formatCurrency(regularPrice) +
        "/month";


    // Distinguish new expenses from price changes.

    effectiveDate.textContent =
        (hasCurrentMonthCost ? "Effective " : "Starting ") +
        details.nextMonthName;


    regularPriceInfo.hidden = false;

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

function updateMonthlyDeleteForm() {

    const expense = getSelectedMonthlyExpense();

    if (!expense) return null;


    // Retrieve the current month's record.

    const currentMonth = getLocalMonthKey();

    const snapshot =
        monthlyExpenseHistory[currentMonth]?.[expense.id];

    const hasCurrentMonthCost = Boolean(snapshot);

    const currentMonthPrice = snapshot?.price ?? 0;


    // Retrieve the selected deletion option.

    const choice = document.querySelector(
        'input[name="monthlyDeleteChoice"]:checked'
    )?.value || "keep";


    // Determine whether to retain this month's cost.

    const keepCurrentMonth =
        hasCurrentMonthCost && choice === "keep";


    const previewCurrentPrice = keepCurrentMonth
        ? currentMonthPrice
        : 0;


    // Update the preview amounts.

    const currentAmount = document.getElementById(
        "monthlyDeletePreviewCurrentAmount"
    );

    currentAmount.textContent =
        formatCurrency(previewCurrentPrice);


    currentAmount.style.color = keepCurrentMonth
        ? "#ffffff"
        : "#4ade80";


    document.getElementById(
        "monthlyDeletePreviewNextAmount"
    ).textContent = formatCurrency(0);


    // Return the deletion settings for later use.

    return {

        keepCurrentMonth: keepCurrentMonth,

        currentMonthPrice: previewCurrentPrice

    };

}

function openMonthlyDeleteScreen() {

    const expense = getSelectedMonthlyExpense();

    if (!expense) return;


    // Process any outstanding monthly transitions.

    processMonthlyExpenseTransition();


    // Retrieve the current month's historical record.

    const currentMonth = getLocalMonthKey();

    const snapshot =
        monthlyExpenseHistory[currentMonth]?.[expense.id];


    const hasCurrentMonthCost = Boolean(snapshot);

    const currentMonthPrice = snapshot?.price ?? 0;


    // Display the expense name.

    document.getElementById(
        "monthlyDeleteExpenseName"
    ).textContent = expense.name;


    // Display the current month's cost.

    document.getElementById(
        "monthlyDeleteCurrentCost"
    ).textContent = hasCurrentMonthCost
        ? formatCurrency(currentMonthPrice)
        : expense.price === null
            ? "Not set"
            : "Not included";


    // Display the regular recurring cost.

    document.getElementById(
        "monthlyDeleteRegularCost"
    ).textContent = expense.price === null
        ? ""
        : "Regular cost: " +
          formatCurrency(expense.price) +
          "/month";


    // Only display scheduling options when
    // the expense has a current month record.

    document.getElementById(
        "monthlyDeleteSchedulePanel"
    ).hidden = !hasCurrentMonthCost;


    // Reset the default scheduling choice.

    document.querySelector(
        'input[name="monthlyDeleteChoice"][value="keep"]'
    ).checked = true;


    // Populate the preview.

    const details = getAllowanceMonthDetails();


    document.getElementById(
        "monthlyDeletePreviewCurrentMonth"
    ).textContent = details.currentMonthName;


    document.getElementById(
        "monthlyDeletePreviewCurrentAmount"
    ).textContent = formatCurrency(currentMonthPrice);


    document.getElementById(
        "monthlyDeletePreviewNextMonth"
    ).textContent = details.nextMonthName + " onward";


    document.getElementById(
        "monthlyDeletePreviewNextAmount"
    ).textContent = formatCurrency(0);


    // Reset the preview colour.

    document.getElementById(
        "monthlyDeletePreviewCurrentAmount"
    ).style.color = "#ffffff";


   // Enable deletion after initialization.

document.getElementById(
    "confirmMonthlyDeleteButton"
).disabled = false;


    showScreen("monthlyDeleteScreen");

updateMonthlyDeleteForm();

}

function closeMonthlyDeleteScreen() {

    showScreen("monthlyExpenseScreen");

}

function confirmMonthlyExpenseDeletion() {

    const expense = getSelectedMonthlyExpense();

    if (!expense) return;


    // Process any outstanding monthly transitions
    // before removing the expense.

    processMonthlyExpenseTransition();


    // Retrieve the selected deletion settings.

    const deletionData = updateMonthlyDeleteForm();

    if (!deletionData) return;


    const currentMonth = getLocalMonthKey();


    // Remove the current month's historical record
    // only if the user chooses not to retain it.

    if (!deletionData.keepCurrentMonth) {

        if (monthlyExpenseHistory[currentMonth]) {

            delete monthlyExpenseHistory[
                currentMonth
            ][expense.id];

        }

    }


    // Remove the expense from the active list.

    monthlyExpenses.splice(
        selectedMonthlyExpenseIndex,
        1
    );


    // Clear the selected expense.

    selectedMonthlyExpenseIndex = null;


    // Save both sets of records.

    saveMonthlyExpenses();

    saveMonthlyExpenseHistory();


    // Refresh the Monthly Expenses menu.

    renderMonthlyExpenses();


    // Return to the Monthly Expenses screen.

    showScreen("monthlyScreen");

}

function getSelectedMonthlyExpense() {

    if (selectedMonthlyExpenseIndex === null) {

        return null;

    }

    return monthlyExpenses[
        selectedMonthlyExpenseIndex
    ] || null;

}

function updateMonthlyPriceForm() {

    const expense = getSelectedMonthlyExpense();

    const saveButton = document.getElementById(
        "saveMonthlyPriceButton"
    );

    saveButton.disabled = true;

    if (!expense) return null;


    const input = document.getElementById(
        "regularMonthlyPriceInput"
    );

    const message = document.getElementById(
        "monthlyPriceValidationMessage"
    );

    const schedulePanel = document.getElementById(
        "monthlyPriceSchedulePanel"
    );

    const previewPanel = document.getElementById(
        "monthlyPricePreviewPanel"
    );


    // Reset validation and panels.

    message.textContent = "";

    input.classList.remove("allowanceInputInvalid");

    schedulePanel.hidden = true;

    previewPanel.hidden = true;


    // Validate the entered price.

    const value = input.value.trim();

    if (value === "") return null;


    const price = parseAllowanceInput(value);


    if (price === null) {

        message.textContent =
            "Enter a valid price with up to two decimal places.";

        input.classList.add("allowanceInputInvalid");

        return null;

    }


    // Retrieve the current and next month.

    const details = getAllowanceMonthDetails();


    // Display the scheduling options.

    schedulePanel.hidden = false;


    const scheduleChoice = document.querySelector(
        'input[name="monthlyPriceScheduleChoice"]:checked'
    )?.value || "current";


    // Determine the applicable current month cost.

    let currentMonthPrice = price;


    if (scheduleChoice === "nextMonth") {

        currentMonthPrice =
            getApplicableMonthlyExpensePrice(
                expense.id
            );

    }


    // Display the expense preview.

    previewPanel.hidden = false;


    document.getElementById(
        "monthlyPricePreviewCurrentMonth"
    ).textContent = details.currentMonthName;


    document.getElementById(
        "monthlyPricePreviewCurrentAmount"
    ).textContent = formatCurrency(
        currentMonthPrice
    );


    document.getElementById(
        "monthlyPricePreviewNextMonth"
    ).textContent =
        details.nextMonthName + " onward";


    document.getElementById(
        "monthlyPricePreviewNextAmount"
    ).textContent = formatCurrency(price);


    // Enable the Save button.

    saveButton.disabled = false;


    return {

        regularPrice: price,

        currentMonthPrice: currentMonthPrice,

        scheduleChoice: scheduleChoice

    };

}

function formatMonthlyPriceInput() {

    const input = document.getElementById(
        "regularMonthlyPriceInput"
    );

    const price = parseAllowanceInput(
        input.value
    );


    if (price === null) return;


    input.value = (price / 100).toFixed(2);


    updateMonthlyPriceForm();

}

function openMonthlyPriceScreen() {

    const expense = getSelectedMonthlyExpense();

    if (!expense) return;


    const isFirstPrice = expense.price === null;


    // Screen heading.

    document.getElementById(
        "monthlyPriceScreenTitle"
    ).textContent = isFirstPrice
        ? "Set Price"
        : "Change Price";


    // Expense name.

    document.getElementById(
        "monthlyPriceExpenseName"
    ).textContent = expense.name;


    // Existing regular monthly price.

    document.getElementById(
        "regularMonthlyPriceInput"
    ).value = isFirstPrice
        ? ""
        : (expense.price / 100).toFixed(2);


    // Scheduling panel heading.

    document.getElementById(
        "monthlyPriceScheduleTitle"
    ).textContent = isFirstPrice
        ? "Apply Monthly Expense"
        : "Apply Changes";


    document.getElementById(
        "monthlyPriceScheduleDescription"
    ).textContent = isFirstPrice
        ? "Would you like to include this expense in the current month?"
        : "When should the new monthly cost take effect?";


    // Current month option.

    document.getElementById(
        "monthlyPriceCurrentTitle"
    ).textContent = isFirstPrice
        ? "Include This Month"
        : "Effective Immediately";


    document.getElementById(
        "monthlyPriceCurrentDescription"
    ).textContent = isFirstPrice
        ? "Include this expense in the current month and all future months."
        : "Update this month's cost and all future months.";


    // Next month option.

    document.getElementById(
        "monthlyPriceNextDescription"
    ).textContent = isFirstPrice
        ? "Include this expense starting next month."
        : "Keep this month's cost unchanged.";


    // Default scheduling choice.

    document.querySelector(
        'input[name="monthlyPriceScheduleChoice"][value="' +
        (isFirstPrice ? "current" : "nextMonth") +
        '"]'
    ).checked = true;


    // Reset validation and preview.

    document.getElementById(
        "monthlyPriceValidationMessage"
    ).textContent = "";


    document.getElementById(
        "regularMonthlyPriceInput"
    ).classList.remove("allowanceInputInvalid");


    document.getElementById(
        "monthlyPriceSchedulePanel"
    ).hidden = isFirstPrice;


    document.getElementById(
        "monthlyPricePreviewPanel"
    ).hidden = true;


    // Configure the Save button.

    const saveButton = document.getElementById(
        "saveMonthlyPriceButton"
    );

    saveButton.textContent = isFirstPrice
        ? "Save Price"
        : "Save Changes";

    saveButton.disabled = true;


    showScreen("monthlyPriceScreen");

updateMonthlyPriceForm();


}

function saveMonthlyPriceChanges() {

    const expense = getSelectedMonthlyExpense();

    if (!expense) return;


    // Process any outstanding monthly transitions
    // before changing the recurring price.

    processMonthlyExpenseTransition();


    // Validate the form.

    const priceData = updateMonthlyPriceForm();

    if (!priceData) return;


    const currentMonth = getLocalMonthKey();


    // Ensure the current month has a snapshot.

    if (!monthlyExpenseHistory[currentMonth]) {

        createMonthlyExpenseSnapshot(currentMonth);

    }


    // Update the current month's historical cost
    // only if requested by the user.

    if (priceData.scheduleChoice === "current") {

        monthlyExpenseHistory[currentMonth][expense.id] = {

            name: expense.name,

            price: priceData.regularPrice

        };

    }


    // Update the regular recurring price.

    expense.price = priceData.regularPrice;


    // Save both sets of records.

    saveMonthlyExpenses();

    saveMonthlyExpenseHistory();


    // Refresh the Monthly Expenses interface.

    renderMonthlyExpenses();

    closeMonthlyPriceScreen();

}


function closeMonthlyPriceScreen() {

    updateMonthlyExpensePrice();

    showScreen("monthlyExpenseScreen");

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

function getDeletedMonthlyExpenseTotal(
    monthKey = getLocalMonthKey()
) {

    // Retrieve the selected month's historical records.

    const snapshot =
        monthlyExpenseHistory[monthKey] || {};


    // Create a set of all active expense IDs.

    const activeExpenseIds = new Set(
        monthlyExpenses.map(expense => expense.id)
    );


    // Calculate the total cost of historical expenses
    // that no longer exist in the active list.

    return Object.entries(snapshot).reduce(
        (total, [expenseId, expense]) => {

            if (activeExpenseIds.has(expenseId)) {

                return total;

            }

            return total + (expense.price ?? 0);

        },
        0
    );

}

function updateMonthlyTotal() {

    // Calculate the current month's historical total.

    const currentMonthTotal =
        getMonthlyExpenseTotal();


    // Calculate the regular recurring total.

    const regularMonthlyTotal = monthlyExpenses.reduce(
        (sum, expense) => sum + (expense.price ?? 0),
        0
    );


    // Retrieve the display elements.

    const totalLabel = document.getElementById(
        "monthlyTotalLabel"
    );

    const totalDisplay = document.getElementById(
        "monthlyTotal"
    );

    const frequency = document.getElementById(
        "monthlyTotalFrequency"
    );

    const regularTotalInfo = document.getElementById(
        "monthlyRegularTotalInfo"
    );

    const regularTotalAmount = document.getElementById(
        "monthlyRegularTotalAmount"
    );

    const effectiveDate = document.getElementById(
        "monthlyRegularTotalEffectiveDate"
    );


    // Reset the display.

    totalLabel.textContent = "Total Monthly Cost";

    totalDisplay.textContent =
        formatCurrency(currentMonthTotal);

    frequency.hidden = false;

    regularTotalInfo.hidden = true;

    regularTotalAmount.textContent = "";

    effectiveDate.textContent = "";

    // Calculate retained deleted expense costs.

const deletedExpenseTotal =
    getDeletedMonthlyExpenseTotal();

const deletedCostInfo = document.getElementById(
    "monthlyDeletedCostInfo"
);


// Reset the deleted expense indicator.

deletedCostInfo.hidden = true;

deletedCostInfo.textContent = "";


// Display the indicator when applicable.

if (deletedExpenseTotal > 0) {

    deletedCostInfo.textContent =
        "Includes " +
        formatCurrency(deletedExpenseTotal) +
        " from deleted expenses";

    deletedCostInfo.hidden = false;

}


    // Hide additional information when both
    // totals are identical.

    if (
        currentMonthTotal === regularMonthlyTotal
    ) return;


    // Retrieve the month names.

    const currentMonthName = new Date().toLocaleDateString(
        "en-CA",
        { month: "long" }
    );

    const details = getAllowanceMonthDetails();


    // Update the current month's label.

    totalLabel.textContent =
        currentMonthName + " Total";

    frequency.hidden = true;


    // Display the regular recurring total.

    regularTotalAmount.textContent =
        formatCurrency(regularMonthlyTotal);

    effectiveDate.textContent =
        details.nextMonthName + " onward";

    regularTotalInfo.hidden = false;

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
    // Update historical allowance names

Object.values(dailyAllowanceHistory).forEach(month => {

    if (month[category.id]) {

        month[category.id].name = newName;

    }

});


// Update historical activity names

Object.values(dailyActivity).forEach(day => {

    if (day[category.id]) {

        day[category.id].categoryName = newName;

    }

});


// Save updated historical names

saveDailyAllowanceHistory();

saveDailyActivity();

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
    // Update historical purchase names

Object.values(dailyActivity).forEach(day => {

    const activity = day[category.id];

    if (!activity) return;

    activity.purchases.forEach(purchase => {

        if (purchase.optionId === option.id) {

            purchase.name = newName;

        }

    });

});


// Save updated historical purchases

saveDailyActivity();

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

        const yearChanged =
    lastDailyMonthKey !== null &&
    currentMonth.slice(0, 4) !==
    lastDailyMonthKey.slice(0, 4);


    // Nothing has changed

    if (!dateChanged && !monthChanged) {

        return;

    }


    // Process monthly transitions

    if (monthChanged) {

    processDailyMonthlyTransition();

    processMonthlyExpenseTransition();

    processYearlyExpenseTransition();

    // Update the Yearly Summary selection

if (yearChanged) {

    updateCalendarYearSelection(

        lastDailyMonthKey.slice(0, 4),

        currentMonth.slice(0, 4)

    );

}

    renderMonthlyExpenses();

    if (getSelectedMonthlyExpense()) {

        updateMonthlyExpensePrice();

    }

    // Refresh yearly expense displays

renderYearlyExpenses();

if (getSelectedYearlyExpense()) {

    updateYearlyExpensePrice();

}

// Protect open yearly management screens
// when the accounting year changes

if (yearChanged) {

    const yearlyPriceScreen =
        document.getElementById("yearlyPriceScreen");

    const yearlyDeleteScreen =
        document.getElementById("yearlyDeleteScreen");

    const priceScreenOpen =
        yearlyPriceScreen.classList.contains("active");

    const deleteScreenOpen =
        yearlyDeleteScreen.classList.contains("active");

    if (priceScreenOpen || deleteScreenOpen) {

        if (getSelectedYearlyExpense()) {

            showScreen("yearlyExpenseScreen");

        } else {

            showScreen("yearlyScreen");

        }

        alert(
            "A new accounting year has begun. " +
            "Your unfinished changes were not saved. " +
            "Please reopen the expense management screen."
        );

    }

}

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

    renderCalendarYearlySummary();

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

function getCalendarMonthlySSBData(monthKey) {

    // Retrieve the selected month's expense snapshot.

    const snapshot =
        monthlyExpenseHistory[monthKey] || {};


    // Retrieve all active monthly expense IDs.

    const activeExpenseIds = new Set(
        monthlyExpenses.map(expense => expense.id)
    );


    // Build the historical expense breakdown.

    const expenses = Object.entries(snapshot).map(
        ([expenseId, expense]) => {

            return {

                id: expenseId,

                name: expense.name,

                price: expense.price ?? 0,

                isDeleted: !activeExpenseIds.has(expenseId)

            };

        }
    );


    // Calculate the total SSB cost.

    const total = expenses.reduce(
        (sum, expense) => sum + expense.price,
        0
    );


    // Calculate retained deleted expense costs.

    const deletedTotal = expenses.reduce(
        (sum, expense) => {

            return expense.isDeleted
                ? sum + expense.price
                : sum;

        },
        0
    );


    // Return the complete monthly SSB summary.

    return {

        expenses: expenses,

        total: total,

        deletedTotal: deletedTotal,

        expenseCount: expenses.length,

        hasRecords: expenses.length > 0

    };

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

function getCalendarYearlyAllowanceData(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);

    const currentYear = getLocalYearKey();

    const currentMonth = getLocalMonthKey();

    const categoryMap = new Map();


    // Create or retrieve a category summary

    function getCategorySummary(categoryId, name) {

        if (!categoryMap.has(categoryId)) {

            categoryMap.set(categoryId, {

                id: categoryId,

                name: name,

                recordedAllowance: 0,

                projectedAllowance: 0,

                totalAllowance: 0,

                recordedMonths: 0,

                projectedMonths: 0,

                hasMissingAllowance: false,

                isDeleted: !dailyCategories.some(
                    category => category.id === categoryId
                )

            });

        }

        return categoryMap.get(categoryId);

    }


    // Process historical and current-month allowances

    Object.entries(dailyAllowanceHistory).forEach(
        ([monthKey, allowances]) => {

            if (!monthKey.startsWith(yearKey + "-")) {

                return;

            }

            if (monthKey > currentMonth) {

                return;

            }

            Object.entries(allowances).forEach(
                ([categoryId, snapshot]) => {

                    const category = getCategorySummary(
                        categoryId,
                        snapshot.name
                    );

                    if (snapshot.allowance == null) {

                        category.hasMissingAllowance = true;

                        return;

                    }

                    category.recordedAllowance +=
                        snapshot.allowance;

                    category.recordedMonths++;

                }
            );

        }
    );


    // Project remaining months of the current year

    if (yearKey === currentYear) {

        const currentMonthNumber =
            Number(currentMonth.slice(5, 7));

        const remainingMonths =
            12 - currentMonthNumber;


        dailyCategories.forEach(activeCategory => {

            const category = getCategorySummary(
                activeCategory.id,
                activeCategory.name
            );

            category.name = activeCategory.name;


            if (activeCategory.monthlyAllowance == null) {

                category.hasMissingAllowance = true;

                return;

            }


            category.projectedAllowance =
                activeCategory.monthlyAllowance *
                remainingMonths;

            category.projectedMonths =
                remainingMonths;

        });

    }


    // Calculate individual annual totals

    const categories = Array.from(
        categoryMap.values()
    );


    categories.forEach(category => {

        category.totalAllowance =
            category.recordedAllowance +
            category.projectedAllowance;

    });


    // Calculate combined annual totals

    const recordedAllowance = categories.reduce(
        (total, category) =>
            total + category.recordedAllowance,
        0
    );


    const projectedAllowance = categories.reduce(
        (total, category) =>
            total + category.projectedAllowance,
        0
    );


    const hasMissingAllowances = categories.some(
        category => category.hasMissingAllowance
    );


    return {

        year: yearKey,

        categories: categories,

        recordedAllowance: recordedAllowance,

        projectedAllowance: projectedAllowance,

        totalAllowance:
            recordedAllowance + projectedAllowance,

        hasMissingAllowances: hasMissingAllowances

    };

}

function getCalendarYearlySpendingData(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);

    const currentDate = getLocalDateKey();

    const categoryMap = new Map();


    // Identify categories with recorded activity

    Object.entries(dailyActivity).forEach(
        ([dateKey, activities]) => {

            if (!dateKey.startsWith(yearKey + "-")) {

                return;

            }

            // Exclude future activity

            if (dateKey > currentDate) {

                return;

            }


            Object.entries(activities).forEach(
                ([categoryId, activity]) => {

                    if (!categoryMap.has(categoryId)) {

                        const currentCategory =
                            dailyCategories.find(
                                category =>
                                    category.id === categoryId
                            );

                        const history =
                            dailyCategoryHistory[categoryId];

                        const name =
                            currentCategory?.name ||
                            history?.name ||
                            activity.categoryName ||
                            "Unknown Category";


                        categoryMap.set(categoryId, {

                            id: categoryId,

                            name: name,

                            spent: 0,

                            purchaseCount: 0,

                            isDeleted: !currentCategory

                        });

                    }


                    const category =
                        categoryMap.get(categoryId);

                    const purchases =
                        activity.purchases || [];


                    purchases.forEach(purchase => {

                        category.spent +=
                            purchase.price ?? 0;

                        category.purchaseCount++;

                    });

                }
            );

        }
    );


    // Build category summaries

    const categories = Array.from(
        categoryMap.values()
    );


    // Calculate total annual spending

    const totalSpent = categories.reduce(
        (total, category) =>
            total + category.spent,
        0
    );


    // Calculate total purchases

    const purchaseCount = categories.reduce(
        (total, category) =>
            total + category.purchaseCount,
        0
    );


    return {

        year: yearKey,

        categories: categories,

        totalSpent: totalSpent,

        purchaseCount: purchaseCount

    };

}

function getCalendarYearlyDailyData(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);


    // Retrieve annual accounting data

    const allowanceData =
        getCalendarYearlyAllowanceData(yearKey);

    const spendingData =
        getCalendarYearlySpendingData(yearKey);


    // Combine all category IDs

    const categoryIds = new Set([

        ...allowanceData.categories.map(
            category => category.id
        ),

        ...spendingData.categories.map(
            category => category.id
        )

    ]);


    const categories = [];


    // Build combined category summaries

    categoryIds.forEach(categoryId => {

        const allowanceCategory =
            allowanceData.categories.find(
                category => category.id === categoryId
            );

        const spendingCategory =
            spendingData.categories.find(
                category => category.id === categoryId
            );


        const name =
            allowanceCategory?.name ||
            spendingCategory?.name ||
            "Unknown Category";


        const recordedAllowance =
            allowanceCategory?.recordedAllowance ?? 0;

        const projectedAllowance =
            allowanceCategory?.projectedAllowance ?? 0;

        const totalAllowance =
            recordedAllowance + projectedAllowance;

        const spent =
            spendingCategory?.spent ?? 0;

        const purchaseCount =
            spendingCategory?.purchaseCount ?? 0;


        // Distinguish zero from missing allowances

        const hasConfiguredAllowance = Boolean(

            allowanceCategory && (

                allowanceCategory.recordedMonths > 0 ||

                allowanceCategory.projectedMonths > 0

            )

        );


        const hasMissingAllowance =
            !hasConfiguredAllowance ||
            Boolean(
                allowanceCategory?.hasMissingAllowance
            );


        // Calculate remaining allowance

        const remaining = hasConfiguredAllowance

            ? totalAllowance - spent

            : null;


        // Calculate percentage used

        const percentageUsed = totalAllowance > 0

            ? (spent / totalAllowance) * 100

            : null;


        const isOverspent =
            hasConfiguredAllowance &&
            spent > totalAllowance;


        const isDeleted = !dailyCategories.some(
            category => category.id === categoryId
        );


        categories.push({

            id: categoryId,

            name: name,

            recordedAllowance: recordedAllowance,

            projectedAllowance: projectedAllowance,

            totalAllowance: totalAllowance,

            spent: spent,

            remaining: remaining,

            percentageUsed: percentageUsed,

            purchaseCount: purchaseCount,

            hasConfiguredAllowance:
                hasConfiguredAllowance,

            hasMissingAllowance:
                hasMissingAllowance,

            isOverspent: isOverspent,

            isDeleted: isDeleted

        });

    });


    // Calculate overall annual totals

    const totalAllowance =
        allowanceData.totalAllowance;

    const totalSpent =
        spendingData.totalSpent;

    const totalRemaining =
        totalAllowance - totalSpent;


    const percentageUsed = totalAllowance > 0

        ? (totalSpent / totalAllowance) * 100

        : null;


    const hasMissingAllowances = categories.some(
        category => category.hasMissingAllowance
    );


    return {

        year: yearKey,

        categories: categories,

        recordedAllowance:
            allowanceData.recordedAllowance,

        projectedAllowance:
            allowanceData.projectedAllowance,

        totalAllowance: totalAllowance,

        totalSpent: totalSpent,

        totalRemaining: totalRemaining,

        percentageUsed: percentageUsed,

        purchaseCount:
            spendingData.purchaseCount,

        hasMissingAllowances:
            hasMissingAllowances,

        isOverspent:
            totalSpent > totalAllowance

    };

}

function getCalendarYearlySSBData(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);

    const currentYear = getLocalYearKey();

    const currentMonth = getLocalMonthKey();

    const expenseMap = new Map();


    // Create or retrieve an expense summary

    function getExpenseSummary(expenseId, name) {

        if (!expenseMap.has(expenseId)) {

            expenseMap.set(expenseId, {

                id: expenseId,

                name: name,

                accountedCost: 0,

                projectedCost: 0,

                totalCost: 0,

                accountedMonths: 0,

                projectedMonths: 0,

                hasConfiguredPrice: false,

                isDeleted: !monthlyExpenses.some(
                    expense => expense.id === expenseId
                )

            });

        }

        return expenseMap.get(expenseId);

    }


    // Process historical and current-month costs

    Object.entries(monthlyExpenseHistory).forEach(
        ([monthKey, expenses]) => {

            if (!monthKey.startsWith(yearKey + "-")) {

                return;

            }

            if (monthKey > currentMonth) {

                return;

            }


            Object.entries(expenses).forEach(
                ([expenseId, snapshot]) => {

                    const expense = getExpenseSummary(
                        expenseId,
                        snapshot.name
                    );

                    if (snapshot.price == null) {

                        return;

                    }

                    expense.accountedCost +=
                        snapshot.price;

                    expense.accountedMonths++;

                    expense.hasConfiguredPrice = true;

                }
            );

        }
    );


    // Project remaining months of the current year

    if (yearKey === currentYear) {

        const currentMonthNumber =
            Number(currentMonth.slice(5, 7));

        const remainingMonths =
            12 - currentMonthNumber;


        monthlyExpenses.forEach(activeExpense => {

            const expense = getExpenseSummary(
                activeExpense.id,
                activeExpense.name
            );

            expense.name = activeExpense.name;


            if (activeExpense.price == null) {

                return;

            }


            expense.hasConfiguredPrice = true;

            expense.projectedCost =
                activeExpense.price * remainingMonths;

            expense.projectedMonths =
                remainingMonths;

        });

    }


    // Build individual expense summaries

    const expenses = Array.from(
        expenseMap.values()
    );


    expenses.forEach(expense => {

        expense.totalCost =
            expense.accountedCost +
            expense.projectedCost;

    });


    // Calculate annual totals

    const accountedCost = expenses.reduce(
        (total, expense) =>
            total + expense.accountedCost,
        0
    );


    const projectedCost = expenses.reduce(
        (total, expense) =>
            total + expense.projectedCost,
        0
    );


    const deletedCost = expenses.reduce(
        (total, expense) => {

            if (expense.isDeleted) {

                return total + expense.accountedCost;

            }

            return total;

        },
        0
    );


    const hasMissingPrices = expenses.some(
        expense => !expense.hasConfiguredPrice
    );


    return {

        year: yearKey,

        expenses: expenses,

        accountedCost: accountedCost,

        projectedCost: projectedCost,

        totalCost:
            accountedCost + projectedCost,

        deletedCost: deletedCost,

        expenseCount: expenses.length,

        hasMissingPrices: hasMissingPrices

    };

}

function getCalendarYearlyExpenseData(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);

    const currentYear = getLocalYearKey();

    const snapshot =
        yearlyExpenseHistory[yearKey] || {};

    const expenseMap = new Map();


    // Process accounted yearly expenses

    if (yearKey <= currentYear) {

        Object.entries(snapshot).forEach(
            ([expenseId, expense]) => {

                expenseMap.set(expenseId, {

                    id: expenseId,

                    name: expense.name,

                    accountedCost:
                        expense.price ?? 0,

                    hasAccountedCost:
                        expense.price != null,

                    hasConfiguredPrice:
                        expense.price != null,

                    isScheduled: false,

                    isDeleted: !yearlyExpenses.some(
                        activeExpense =>
                            activeExpense.id === expenseId
                    )

                });

            }
        );

    }


    // Include active expenses for the current year

    if (yearKey === currentYear) {

        yearlyExpenses.forEach(activeExpense => {

            const existingExpense =
                expenseMap.get(activeExpense.id);


            if (existingExpense) {

                existingExpense.name =
                    activeExpense.name;

                return;

            }


            expenseMap.set(activeExpense.id, {

                id: activeExpense.id,

                name: activeExpense.name,

                accountedCost: 0,

                hasAccountedCost: false,

                hasConfiguredPrice:
                    activeExpense.price != null,

                isScheduled:
                    activeExpense.price != null,

                isDeleted: false

            });

        });

    }


    // Build individual expense summaries

    const expenses = Array.from(
        expenseMap.values()
    );


    // Calculate total accounted cost

    const accountedCost = expenses.reduce(
        (total, expense) =>
            total + expense.accountedCost,
        0
    );


    // Calculate retained deleted expense costs

    const deletedCost = expenses.reduce(
        (total, expense) => {

            if (expense.isDeleted) {

                return total + expense.accountedCost;

            }

            return total;

        },
        0
    );


    const hasMissingPrices = expenses.some(
        expense => !expense.hasConfiguredPrice
    );


    return {

        year: yearKey,

        expenses: expenses,

        accountedCost: accountedCost,

        projectedCost: 0,

        totalCost: accountedCost,

        deletedCost: deletedCost,

        expenseCount: expenses.length,

        hasMissingPrices: hasMissingPrices

    };

}

function getCalendarYearlySummaryData(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);

    const currentYear = getLocalYearKey();


    // Retrieve all three accounting systems

    const daily =
        getCalendarYearlyDailyData(yearKey);

    const ssb =
        getCalendarYearlySSBData(yearKey);

    const yearly =
        getCalendarYearlyExpenseData(yearKey);


    // Calculate projected annual budget and expenses

    const projectedAnnualBudget =

        daily.totalAllowance +

        ssb.totalCost +

        yearly.totalCost;


    // Calculate total accounted spending

    const totalAccountedSpending =

        daily.totalSpent +

        ssb.accountedCost +

        yearly.accountedCost;


    // Calculate total recorded budget and expenses

    const recordedAnnualBudget =

        daily.recordedAllowance +

        ssb.accountedCost +

        yearly.accountedCost;


    // Calculate future projected budget and expenses

    const futureProjectedBudget =

        daily.projectedAllowance +

        ssb.projectedCost;


    // Identify incomplete accounting information

    const hasMissingValues =

        daily.hasMissingAllowances ||

        ssb.hasMissingPrices ||

        yearly.hasMissingPrices;


    // Determine whether the year contains records

    const hasRecords =

        daily.categories.length > 0 ||

        ssb.expenses.length > 0 ||

        yearly.expenses.length > 0;


    // Return the complete annual summary

    return {

        year: yearKey,

        isCurrentYear:
            yearKey === currentYear,

        isHistoricalYear:
            yearKey < currentYear,

        isFutureYear:
            yearKey > currentYear,

        daily: daily,

        ssb: ssb,

        yearly: yearly,

        projectedAnnualBudget:
            projectedAnnualBudget,

        totalAccountedSpending:
            totalAccountedSpending,

        recordedAnnualBudget:
            recordedAnnualBudget,

        futureProjectedBudget:
            futureProjectedBudget,

        hasMissingValues:
            hasMissingValues,

        hasRecords:
            hasRecords

    };

}

function getCalendarAvailableYears() {

    const currentYear =
        Number(getLocalYearKey());


    const recordedYears =
        new Set([currentYear]);


    // Daily allowance history

    Object.keys(dailyAllowanceHistory)
        .forEach(monthKey => {

            recordedYears.add(
                Number(monthKey.slice(0, 4))
            );

        });


    // Daily spending and activity history

    Object.keys(dailyActivity)
        .forEach(dateKey => {

            recordedYears.add(
                Number(dateKey.slice(0, 4))
            );

        });


    // Monthly expense history

    Object.keys(monthlyExpenseHistory)
        .forEach(monthKey => {

            recordedYears.add(
                Number(monthKey.slice(0, 4))
            );

        });


    // Yearly expense history

    Object.keys(yearlyExpenseHistory)
        .forEach(yearKey => {

            recordedYears.add(
                Number(yearKey)
            );

        });


    // Exclude invalid and future years

    const validYears =
        Array.from(recordedYears).filter(year =>

            Number.isInteger(year) &&
            year >= 1000 &&
            year <= currentYear

        );


    const earliestYear =
        Math.min(...validYears);


    // Include every accounting year in the range

    const availableYears = [];


    for (
        let year = earliestYear;
        year <= currentYear;
        year++
    ) {

        availableYears.push(String(year));

    }


    return availableYears;

}

function getCalendarYearBounds() {

    const availableYears =
        getCalendarAvailableYears();


    return {

        earliestYear:
            availableYears[0],

        latestYear:
            availableYears[
                availableYears.length - 1
            ],

        availableYears:
            availableYears

    };

}

function changeCalendarYear(direction) {

    const bounds =
        getCalendarYearBounds();


    const currentSelection =
        Number(
            selectedCalendarYear ??
            getLocalYearKey()
        );


    const targetYear =
        currentSelection + direction;


    // Prevent navigation outside available years

    if (
        targetYear < Number(bounds.earliestYear) ||
        targetYear > Number(bounds.latestYear)
    ) {

        return;

    }


    selectedCalendarYear =
        String(targetYear);


    renderCalendarYearlySummary();

}

function updateCalendarYearSelection(
    previousYear,
    currentYear
) {

    if (
        selectedCalendarYear === null ||
        selectedCalendarYear === previousYear
    ) {

        selectedCalendarYear = currentYear;

    }


    const bounds =
        getCalendarYearBounds();


    // Keep the selection within valid bounds

    if (
        Number(selectedCalendarYear) <
        Number(bounds.earliestYear)
    ) {

        selectedCalendarYear =
            bounds.earliestYear;

    }


    if (
        Number(selectedCalendarYear) >
        Number(bounds.latestYear)
    ) {

        selectedCalendarYear =
            bounds.latestYear;

    }

}

function renderCalendarYearNavigation(
    parent,
    yearKey
) {

    const bounds =
        getCalendarYearBounds();


    const navigation =
        createCalendarYearlyElement(
            "div",
            "calendarYearlyNavigation"
        );


    // Previous year button

    const previousButton =
        createCalendarYearlyElement(
            "button",
            "calendarNavigationButton",
            "❮"
        );

    previousButton.type = "button";

    previousButton.setAttribute(
        "aria-label",
        "Previous Year"
    );

    previousButton.disabled =
        Number(yearKey) <=
        Number(bounds.earliestYear);

    previousButton.addEventListener(
        "click",
        () => changeCalendarYear(-1)
    );


    // Selected year title

    const yearTitle =
        createCalendarYearlyElement(
            "div",
            "calendarYearlySummaryTitle",
            yearKey
        );


    // Next year button

    const nextButton =
        createCalendarYearlyElement(
            "button",
            "calendarNavigationButton",
            "❯"
        );

    nextButton.type = "button";

    nextButton.setAttribute(
        "aria-label",
        "Next Year"
    );

    nextButton.disabled =
        Number(yearKey) >=
        Number(bounds.latestYear);

    nextButton.addEventListener(
        "click",
        () => changeCalendarYear(1)
    );


    // Assemble navigation

    navigation.appendChild(previousButton);

    navigation.appendChild(yearTitle);

    navigation.appendChild(nextButton);


    parent.appendChild(navigation);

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

function toggleCalendarMonthlySSB() {

    calendarMonthlySSBExpanded =
        !calendarMonthlySSBExpanded;

    renderCalendarMonthlySummary();

}

function renderCalendarMonthlySSB(parent, monthKey) {

    // Retrieve the selected month's SSB data.

    const ssbData =
        getCalendarMonthlySSBData(monthKey);


    // Create the main SSB section.

    const section = document.createElement("div");

    section.className = "calendarSSBSection";

    // Handle months without recorded SSB expenses.

if (!ssbData.hasRecords) {

    addCalendarDetailElement(
        section,
        "div",
        "calendarSSBHeading",
        "Subscriptions, Services & Bills"
    );

    addCalendarDetailElement(
        section,
        "div",
        "calendarSSBTotal",
        formatCurrency(0)
    );

    addCalendarDetailElement(
        section,
        "div",
        "calendarSSBCount",
        "No monthly expenses accounted for."
    );

    parent.appendChild(section);

    return;

}


    // Create the expandable SSB header.

const header = document.createElement("button");

header.type = "button";

header.className = "calendarSSBHeader";

header.setAttribute(
    "aria-expanded",
    String(calendarMonthlySSBExpanded)
);

header.setAttribute(
    "aria-controls",
    "calendarSSBBreakdown"
);

header.addEventListener(
    "click",
    toggleCalendarMonthlySSB
);


// Create the heading row.

const headingRow = document.createElement("div");

headingRow.className = "calendarSSBHeadingRow";


// Create the section heading.

const heading = document.createElement("div");

heading.className = "calendarSSBHeading";

heading.textContent =
    "Subscriptions, Services & Bills";

headingRow.appendChild(heading);


// Create the expansion arrow.

const arrow = document.createElement("span");

arrow.className = "calendarSSBArrow";

arrow.textContent =
    calendarMonthlySSBExpanded ? "▲" : "▼";

arrow.setAttribute("aria-hidden", "true");

headingRow.appendChild(arrow);

header.appendChild(headingRow);

section.appendChild(header);


    // Display the total SSB cost.

    addCalendarDetailElement(
        header,
        "div",
        "calendarSSBTotal",
        formatCurrency(ssbData.total)
    );


    // Display the number of recorded expenses.

    addCalendarDetailElement(
        header,
        "div",
        "calendarSSBCount",
        ssbData.expenseCount +
        (ssbData.expenseCount === 1
            ? " expense"
            : " expenses") +
        " accounted for this month"
    );


    // Create the expense breakdown container.

    const breakdown = document.createElement("div");

    breakdown.className = "calendarSSBBreakdown";

    breakdown.id = "calendarSSBBreakdown";

breakdown.hidden = !calendarMonthlySSBExpanded;


    // Create an individual row for each expense.

    ssbData.expenses.forEach(expense => {

        const row = document.createElement("div");

        row.className = "calendarSSBExpenseRow";


        // Create the expense name container.

        const nameContainer =
            document.createElement("div");

        nameContainer.className =
            "calendarSSBExpenseNameContainer";


        // Display the historical expense name.

        addCalendarDetailElement(
            nameContainer,
            "div",
            "calendarSSBExpenseName",
            expense.name
        );


        // Identify deleted expenses.

        if (expense.isDeleted) {

            addCalendarDetailElement(
                nameContainer,
                "div",
                "calendarSSBDeletedLabel",
                "Deleted"
            );

        }


        row.appendChild(nameContainer);


        // Display the historical expense price.

        addCalendarDetailElement(
            row,
            "div",
            "calendarSSBExpensePrice",
            formatCurrency(expense.price)
        );


        breakdown.appendChild(row);

    });


    // Create the breakdown total row.

    const totalRow = document.createElement("div");

    totalRow.className = "calendarSSBBreakdownTotal";


    addCalendarDetailElement(
        totalRow,
        "span",
        "calendarSSBBreakdownTotalLabel",
        "Total SSB"
    );


    addCalendarDetailElement(
        totalRow,
        "span",
        "calendarSSBBreakdownTotalAmount",
        formatCurrency(ssbData.total)
    );


    breakdown.appendChild(totalRow);

    section.appendChild(breakdown);

    parent.appendChild(section);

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

    const ssbData =
        getCalendarMonthlySSBData(monthKey);

    if (ssbData.hasRecords) {

        addCalendarDetailElement(
            panel,
            "div",
            "calendarDetailsMessage",
            "No daily expense records for this month."
        );

        renderCalendarMonthlySSB(panel, monthKey);

    } else {

        addCalendarDetailElement(
            panel,
            "div",
            "calendarDetailsMessage",
            "No expense records for this month."
        );

    }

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

    renderCalendarMonthlySSB(panel, monthKey);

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

function toggleCalendarYearlySummary() {

    calendarYearlySummaryExpanded =
        !calendarYearlySummaryExpanded;


    const summary =
        document.getElementById(
            "calendarYearlySummary"
        );

    const button =
        document.getElementById(
            "calendarYearlySummaryButton"
        );

    const arrow =
        document.getElementById(
            "calendarYearlySummaryArrow"
        );


    summary.hidden =
        !calendarYearlySummaryExpanded;


    button.setAttribute(
        "aria-expanded",
        String(calendarYearlySummaryExpanded)
    );


    arrow.textContent =
        calendarYearlySummaryExpanded
            ? "▲"
            : "▼";


    if (calendarYearlySummaryExpanded) {

        if (selectedCalendarYear === null) {

            selectedCalendarYear =
                getLocalYearKey();

        }

        renderCalendarYearlySummary();

    }

}

function renderCalendarYearlySummary() {

    const container =
        document.getElementById(
            "calendarYearlySummary"
        );


    if (!calendarYearlySummaryExpanded) {

        return;

    }


    const yearKey =
        selectedCalendarYear ??
        getLocalYearKey();


    const data =
        getCalendarYearlySummaryData(yearKey);


    // Clear existing summary content

    container.innerHTML = "";


  // Display accounting year navigation

renderCalendarYearNavigation(
    container,
    yearKey
);


    // Handle years without accounting records

    if (!data.hasRecords) {

        const emptyMessage =
            document.createElement("div");

        emptyMessage.className =
            "calendarDetailsMessage";

        emptyMessage.textContent =
            "No expense records for this year.";

        container.appendChild(emptyMessage);

        return;

    }


    // Render combined financial overview

    renderCalendarYearlyOverview(
        container,
        data
    );

    renderCalendarYearlyDaily(
    container,
    data.daily
);

renderCalendarYearlySSB(
    container,
    data.ssb
);

renderCalendarYearlyExpenses(
    container,
    data.yearly
);

}

function renderCalendarYearlyOverview(
    parent,
    data
) {

    const panel =
        document.createElement("div");

    panel.className =
        "calendarYearlyOverviewPanel";


    // Projected annual budget and expenses

    const budgetLabel =
        document.createElement("div");

    budgetLabel.className =
        "calendarYearlyOverviewLabel";

    budgetLabel.textContent =
        data.isHistoricalYear

            ? "Annual Budget & Expenses"

            : "Projected Annual Budget & Expenses";


    const budgetAmount =
        document.createElement("div");

    budgetAmount.className =
        "calendarYearlyOverviewAmount";

    budgetAmount.textContent =
        formatCurrency(
            data.projectedAnnualBudget
        );


    panel.appendChild(budgetLabel);

    panel.appendChild(budgetAmount);


    // Divider

    const divider =
        document.createElement("div");

    divider.className =
        "calendarYearlyOverviewDivider";

    panel.appendChild(divider);


    // Total accounted spending

    const spendingLabel =
        document.createElement("div");

    spendingLabel.className =
        "calendarYearlyOverviewLabel";

    spendingLabel.textContent =
        "Total Accounted Spending";


    const spendingAmount =
        document.createElement("div");

    spendingAmount.className =
        "calendarYearlyOverviewAmount " +
        "calendarYearlySpendingAmount";

    spendingAmount.textContent =
        formatCurrency(
            data.totalAccountedSpending
        );


    panel.appendChild(spendingLabel);

    panel.appendChild(spendingAmount);


    // Accounting explanation

    const description =
        document.createElement("div");

    description.className =
        "calendarYearlyOverviewDescription";

    description.textContent =
        "Includes recorded purchases and accounted " +
        "monthly and yearly expenses. Accounted " +
        "expenses are not necessarily confirmed payments.";

    panel.appendChild(description);


    // Missing allowance or price warning

    if (data.hasMissingValues) {

        const warning =
            document.createElement("div");

        warning.className =
            "calendarYearlyOverviewWarning";

        warning.textContent =
            "Some allowances or expense prices are not " +
            "configured. Annual totals may be incomplete.";

        panel.appendChild(warning);

    }


    parent.appendChild(panel);

}

function createCalendarYearlyElement(
    tag,
    className,
    text = null
) {

    const element =
        document.createElement(tag);

    if (className) {

        element.className = className;

    }

    if (text !== null) {

        element.textContent = text;

    }

    return element;

}


function createCalendarYearlyValueRow(
    label,
    value,
    valueClass = ""
) {

    const row = createCalendarYearlyElement(
        "div",
        "calendarYearlyValueRow"
    );


    const labelElement =
        createCalendarYearlyElement(
            "span",
            "calendarYearlyValueLabel",
            label
        );


    const valueElement =
        createCalendarYearlyElement(
            "span",
            "calendarYearlyValueAmount " +
                valueClass,
            value
        );


    row.appendChild(labelElement);

    row.appendChild(valueElement);


    return row;

}

function createCalendarYearlyProgressBar(
    spent,
    allowance,
    hasConfiguredAllowance = true
) {

    if (!hasConfiguredAllowance) {

        return null;

    }


    const percentage =
        allowance > 0

            ? (spent / allowance) * 100

            : spent > 0
                ? 100
                : 0;


    const barWidth =
        Math.max(
            0,
            Math.min(percentage, 100)
        );


    const track =
        createCalendarYearlyElement(
            "div",
            "calendarYearlyProgressTrack"
        );


    const fill =
        createCalendarYearlyElement(
            "div",
            "calendarYearlyProgressFill"
        );


    fill.style.width =
        barWidth + "%";


    if (percentage >= 75) {

        fill.classList.add(
            "calendarYearlyProgressRed"
        );

    } else if (percentage >= 50) {

        fill.classList.add(
            "calendarYearlyProgressYellow"
        );

    } else {

        fill.classList.add(
            "calendarYearlyProgressGreen"
        );

    }


    track.appendChild(fill);


    track.setAttribute(
        "role",
        "progressbar"
    );

    track.setAttribute(
        "aria-label",
        "Annual allowance used"
    );

    track.setAttribute(
        "aria-valuemin",
        "0"
    );

    track.setAttribute(
        "aria-valuemax",
        "100"
    );

    track.setAttribute(
        "aria-valuenow",
        String(barWidth)
    );

    track.setAttribute(
        "aria-valuetext",
        allowance > 0
            ? percentage.toFixed(1) + "% used"
            : spent > 0
                ? "Spending exceeds zero allowance"
                : "Zero allowance and no spending"
    );


    return track;

}

function getCalendarYearlyPercentageClass(percentage) {

    if (percentage >= 75) {

        return "calendarYearlyPercentageRed";

    }

    if (percentage >= 50) {

        return "calendarYearlyPercentageYellow";

    }

    return "calendarYearlyPercentageGreen";

}

function renderCalendarYearlyDaily(
    parent,
    data
) {

    const section =
        createCalendarYearlyElement(
            "div",
            "calendarYearlySection"
        );


    // Expandable section header

    const header =
        createCalendarYearlyElement(
            "button",
            "calendarYearlySectionHeader"
        );

    header.type = "button";

    header.setAttribute(
        "aria-expanded",
        String(calendarYearlyDailyExpanded)
    );

    header.setAttribute(
        "aria-controls",
        "calendarYearlyDailyDetails"
    );


    const title =
        createCalendarYearlyElement(
            "span",
            "calendarYearlySectionTitle",
            "Daily Expenses"
        );


    const arrow =
        createCalendarYearlyElement(
            "span",
            "calendarYearlySectionArrow",
            calendarYearlyDailyExpanded
                ? "▲"
                : "▼"
        );


    header.appendChild(title);

    header.appendChild(arrow);


    header.addEventListener("click", () => {

        calendarYearlyDailyExpanded =
            !calendarYearlyDailyExpanded;

        renderCalendarYearlySummary();

    });


    section.appendChild(header);


    // Overall annual allowance

    const allowanceLabel =
        createCalendarYearlyElement(
            "div",
            "calendarYearlyOverviewLabel",
            "Annual Allowance"
        );


    const allowanceAmount =
        createCalendarYearlyElement(
            "div",
            "calendarYearlySectionAmount",
            formatCurrency(data.totalAllowance)
        );


    section.appendChild(allowanceLabel);

    section.appendChild(allowanceAmount);


    // Overall annual spending

    section.appendChild(

        createCalendarYearlyValueRow(

            "Total Spent",

            formatCurrency(data.totalSpent),

            "calendarYearlyNegative"

        )

    );


    // Overall remaining allowance

    section.appendChild(

        createCalendarYearlyValueRow(

            data.isOverspent
                ? "Over Allowance"
                : "Remaining",

            formatCurrency(
                Math.abs(data.totalRemaining)
            ),

            data.isOverspent
                ? "calendarYearlyNegative"
                : "calendarYearlyPositive"

        )

    );

    // Overall annual allowance progress bar

const progressBar =
    createCalendarYearlyProgressBar(

        data.totalSpent,

        data.totalAllowance,

        data.categories.some(
            category =>
                category.hasConfiguredAllowance
        )

    );


if (progressBar) {

    section.appendChild(progressBar);

}


    // Overall percentage used

if (data.percentageUsed !== null) {

    section.appendChild(

        createCalendarYearlyValueRow(

            "Allowance Used",

            data.percentageUsed.toFixed(1) + "%",

            getCalendarYearlyPercentageClass(
                data.percentageUsed
            )

        )

    );

}


    // Missing allowance notice

    if (data.hasMissingAllowances) {

        section.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlySectionNotice",
                "Some allowances are not configured. " +
                "Remaining balances are based on " +
                "known allowances."
            )

        );

    }


    // Individual category breakdown

    const details =
        createCalendarYearlyElement(
            "div",
            "calendarYearlySectionDetails"
        );

    details.id =
        "calendarYearlyDailyDetails";

    details.hidden =
        !calendarYearlyDailyExpanded;


    if (calendarYearlyDailyExpanded) {

    const visibleCategories =
        data.categories.filter(category =>

            !category.isDeleted ||
            category.spent !== 0

        );


    if (visibleCategories.length === 0) {

        details.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarDetailsMessage",
                "No daily expense categories to display."
            )

        );

    }


    visibleCategories.forEach(category => {

        renderCalendarYearlyDailyCategory(
            details,
            category
        );

    });


    const hiddenCategories =
        data.categories.filter(category =>

            category.isDeleted &&
            category.spent === 0

        );


    if (hiddenCategories.length > 0) {

        const hiddenAllowance =
            hiddenCategories.reduce(
                (total, category) =>
                    total + category.totalAllowance,
                0
            );


        let message =
            hiddenCategories.length +
            (hiddenCategories.length === 1
                ? " deleted category"
                : " deleted categories") +
            " with no spending hidden.";


        if (hiddenAllowance > 0) {

            message +=
                " Includes " +
                formatCurrency(hiddenAllowance) +
                " in retained annual allowances.";

        }


        details.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlyCategoryMeta",
                message
            )

        );

    }

}


    section.appendChild(details);

    parent.appendChild(section);

}

function renderCalendarYearlyDailyCategory(
    parent,
    category
) {

    const card =
        createCalendarYearlyElement(
            "div",
            "calendarYearlyCategoryCard"
        );


    // Category name

    const name =
        createCalendarYearlyElement(
            "div",
            "calendarYearlyCategoryName",
            category.name
        );

    card.appendChild(name);


    // Deleted category indicator

    if (category.isDeleted) {

        card.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlyCategoryMeta",
                "Deleted category"
            )

        );

    }


    // Annual allowance

    card.appendChild(

        createCalendarYearlyValueRow(

            "Annual Allowance",

            category.hasConfiguredAllowance

                ? formatCurrency(
                    category.totalAllowance
                )

                : "Not set"

        )

    );


    // Actual spending

    card.appendChild(

        createCalendarYearlyValueRow(

            "Total Spent",

            formatCurrency(category.spent),

            "calendarYearlyNegative"

        )

    );


    // Remaining allowance

    if (category.hasConfiguredAllowance) {

        card.appendChild(

            createCalendarYearlyValueRow(

                category.isOverspent
                    ? "Over Allowance"
                    : "Remaining",

                formatCurrency(
                    Math.abs(category.remaining)
                ),

                category.isOverspent
                    ? "calendarYearlyNegative"
                    : "calendarYearlyPositive"

            )

        );

    }

    // Individual annual allowance progress bar

const progressBar =
    createCalendarYearlyProgressBar(

        category.spent,

        category.totalAllowance,

        category.hasConfiguredAllowance

    );


if (progressBar) {

    card.appendChild(progressBar);

}


    // Percentage used

if (category.percentageUsed !== null) {

    card.appendChild(

        createCalendarYearlyValueRow(

            "Allowance Used",

            category.percentageUsed.toFixed(1) + "%",

            getCalendarYearlyPercentageClass(
                category.percentageUsed
            )

        )

    );

}


    // Missing allowance notice

    if (category.hasMissingAllowance) {

        card.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlySectionNotice",
                category.hasConfiguredAllowance

                    ? "Allowance information " +
                      "may be incomplete."

                    : "No allowance configured."

            )

        );

    }


    parent.appendChild(card);

}

function renderCalendarYearlySSB(
    parent,
    data
) {

    const section =
        createCalendarYearlyElement(
            "div",
            "calendarYearlySection"
        );


    // Expandable header

    const header =
        createCalendarYearlyElement(
            "button",
            "calendarYearlySectionHeader"
        );

    header.type = "button";

    header.setAttribute(
        "aria-expanded",
        String(calendarYearlySSBExpanded)
    );

    header.setAttribute(
        "aria-controls",
        "calendarYearlySSBDetails"
    );


    header.appendChild(

        createCalendarYearlyElement(
            "span",
            "calendarYearlySectionTitle",
            "Subscriptions, Services & Bills"
        )

    );


    header.appendChild(

        createCalendarYearlyElement(
            "span",
            "calendarYearlySectionArrow",
            calendarYearlySSBExpanded
                ? "▲"
                : "▼"
        )

    );


    header.addEventListener("click", () => {

        calendarYearlySSBExpanded =
            !calendarYearlySSBExpanded;

        renderCalendarYearlySummary();

    });


    section.appendChild(header);


    // Annual cost

    section.appendChild(

        createCalendarYearlyElement(
            "div",
            "calendarYearlyOverviewLabel",
            data.year < getLocalYearKey()
                ? "Annual Cost"
                : "Projected Annual Cost"
        )

    );


    section.appendChild(

        createCalendarYearlyElement(
            "div",
            "calendarYearlySectionAmount",
            formatCurrency(data.totalCost)
        )

    );


    // Accounted cost

    section.appendChild(

        createCalendarYearlyValueRow(

            "Accounted Cost",

            formatCurrency(data.accountedCost),

            "calendarYearlyNegative"

        )

    );


    // Future projected cost

    if (
    data.year === getLocalYearKey() &&
    data.projectedCost > 0
) {

        section.appendChild(

            createCalendarYearlyValueRow(

                "Future Projected Cost",

                formatCurrency(data.projectedCost)

            )

        );

    }


    // Missing price notice

    if (data.hasMissingPrices) {

        section.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlySectionNotice",
                "Some expense prices are not configured. " +
                "Annual costs may be incomplete."
            )

        );

    }


    // Expandable expense breakdown

    const details =
        createCalendarYearlyElement(
            "div",
            "calendarYearlySectionDetails"
        );

    details.id =
        "calendarYearlySSBDetails";

    details.hidden =
        !calendarYearlySSBExpanded;


    if (calendarYearlySSBExpanded) {

        const visibleExpenses =
            data.expenses.filter(expense =>

                !expense.isDeleted ||
                expense.totalCost !== 0

            );


        if (visibleExpenses.length === 0) {

            details.appendChild(

                createCalendarYearlyElement(
                    "div",
                    "calendarDetailsMessage",
                    "No SSB expense records to display."
                )

            );

        }


        visibleExpenses.forEach(expense => {

            renderCalendarYearlySSBExpense(
                details,
                expense,
                data.year
            );

        });

    }


    section.appendChild(details);

    parent.appendChild(section);

}

function renderCalendarYearlySSBExpense(
    parent,
    expense,
    yearKey
) {

    const card =
        createCalendarYearlyElement(
            "div",
            "calendarYearlyCategoryCard"
        );


    // Expense name

    card.appendChild(

        createCalendarYearlyElement(
            "div",
            "calendarYearlyCategoryName",
            expense.name
        )

    );


    // Deleted expense indicator

    if (expense.isDeleted) {

        card.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlyCategoryMeta",
                "Deleted expense"
            )

        );

    }


    // Annual cost

    card.appendChild(

        createCalendarYearlyValueRow(

            "Annual Cost",

            expense.hasConfiguredPrice

                ? formatCurrency(expense.totalCost)

                : "Not set"

        )

    );


    // Accounted cost

    card.appendChild(

        createCalendarYearlyValueRow(

            "Accounted Cost",

            formatCurrency(expense.accountedCost),

            "calendarYearlyNegative"

        )

    );


    // Future projected cost

    if (
    yearKey === getLocalYearKey() &&
    expense.projectedCost > 0
) {

        card.appendChild(

            createCalendarYearlyValueRow(

                "Future Projected Cost",

                formatCurrency(expense.projectedCost)

            )

        );

    }


    // Missing price notice

    if (!expense.hasConfiguredPrice) {

        card.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlySectionNotice",
                "No expense price configured."
            )

        );

    }


    parent.appendChild(card);

}

function renderCalendarYearlyExpenses(
    parent,
    data
) {

    const section =
        createCalendarYearlyElement(
            "div",
            "calendarYearlySection"
        );


    // Expandable header

    const header =
        createCalendarYearlyElement(
            "button",
            "calendarYearlySectionHeader"
        );

    header.type = "button";

    header.setAttribute(
        "aria-expanded",
        String(calendarYearlyExpensesExpanded)
    );

    header.setAttribute(
        "aria-controls",
        "calendarYearlyExpensesDetails"
    );


    header.appendChild(

        createCalendarYearlyElement(
            "span",
            "calendarYearlySectionTitle",
            "Yearly Expenses"
        )

    );


    header.appendChild(

        createCalendarYearlyElement(
            "span",
            "calendarYearlySectionArrow",
            calendarYearlyExpensesExpanded
                ? "▲"
                : "▼"
        )

    );


    header.addEventListener("click", () => {

        calendarYearlyExpensesExpanded =
            !calendarYearlyExpensesExpanded;

        renderCalendarYearlySummary();

    });


    section.appendChild(header);


    // Total annual cost

    section.appendChild(

        createCalendarYearlyElement(
            "div",
            "calendarYearlyOverviewLabel",
            "Total Annual Cost"
        )

    );


    section.appendChild(

        createCalendarYearlyElement(
            "div",
            "calendarYearlySectionAmount calendarYearlyNegative",
formatCurrency(data.totalCost)
        )

    );



    // Missing price notice

    if (data.hasMissingPrices) {

        section.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlySectionNotice",
                "Some yearly expense prices are not " +
                "configured. Annual costs may be incomplete."
            )

        );

    }


    // Expandable expense breakdown

    const details =
        createCalendarYearlyElement(
            "div",
            "calendarYearlySectionDetails"
        );

    details.id =
        "calendarYearlyExpensesDetails";

    details.hidden =
        !calendarYearlyExpensesExpanded;


    if (calendarYearlyExpensesExpanded) {

        const visibleExpenses =
            data.expenses.filter(expense =>

                !expense.isDeleted ||
                expense.accountedCost !== 0

            );


        if (visibleExpenses.length === 0) {

            details.appendChild(

                createCalendarYearlyElement(
                    "div",
                    "calendarDetailsMessage",
                    "No yearly expense records to display."
                )

            );

        }


        visibleExpenses.forEach(expense => {

            renderCalendarYearlyExpense(
                details,
                expense,
                data.year
            );

        });

    }


    section.appendChild(details);

    parent.appendChild(section);

}

function renderCalendarYearlyExpense(
    parent,
    expense,
    yearKey
) {

    const card =
        createCalendarYearlyElement(
            "div",
            "calendarYearlyCategoryCard"
        );


    // Expense name

    card.appendChild(

        createCalendarYearlyElement(
            "div",
            "calendarYearlyCategoryName",
            expense.name
        )

    );


    // Deleted expense indicator

    if (expense.isDeleted) {

        card.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlyCategoryMeta",
                "Deleted expense"
            )

        );

    }


    // Annual cost

if (expense.isScheduled) {

    card.appendChild(

        createCalendarYearlyElement(
            "div",
            "calendarYearlyValueLabel",
            "Not included this year"
        )

    );

} else {

    card.appendChild(

        createCalendarYearlyValueRow(

            "Annual Cost",

            expense.hasConfiguredPrice

                ? formatCurrency(expense.accountedCost)

                : "Not set",

            expense.hasAccountedCost

                ? "calendarYearlyNegative"

                : ""

        )

    );

}


    // Scheduled expense notice

    if (expense.isScheduled) {

        const nextYear =
            Number(yearKey) + 1;


        card.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlyCategoryMeta",
                "Scheduled to begin in " + nextYear
            )

        );

    }


    // Missing price notice

    if (!expense.hasConfiguredPrice) {

        card.appendChild(

            createCalendarYearlyElement(
                "div",
                "calendarYearlySectionNotice",
                "No expense price configured."
            )

        );

    }


    parent.appendChild(card);

}

/* ========================================
   YEARLY EXPENSES
======================================== */



function saveYearlyExpenses() {

    localStorage.setItem(
        "yearlyExpenses",
        JSON.stringify(yearlyExpenses)
    );

}


function saveYearlyExpenseHistory() {

    localStorage.setItem(
        "yearlyExpenseHistory",
        JSON.stringify(yearlyExpenseHistory)
    );

}


function getLocalYearKey(date = getAppDate()) {

    return String(date.getFullYear());

}


function getYearlyExpenseTotal(
    yearKey = getLocalYearKey()
) {

    const expenses = yearlyExpenseHistory[yearKey] || {};

    return Object.values(expenses).reduce(
        (total, expense) => total + (expense.price ?? 0),
        0
    );

}

function createYearlyExpenseSnapshot(yearKey) {

    if (
        Object.prototype.hasOwnProperty.call(
            yearlyExpenseHistory,
            yearKey
        )
    ) {
        return;
    }

    yearlyExpenseHistory[yearKey] = {};

    yearlyExpenses.forEach(expense => {

        if (expense.price === null) return;

        yearlyExpenseHistory[yearKey][expense.id] = {

            name: expense.name,

            price: expense.price

        };

    });

}

function processYearlyExpenseTransition() {

    const currentYear = getLocalYearKey();

    if (!lastProcessedExpenseYear) {

        createYearlyExpenseSnapshot(currentYear);

        lastProcessedExpenseYear = currentYear;

    } else if (lastProcessedExpenseYear < currentYear) {

        let year = Number(lastProcessedExpenseYear) + 1;

        while (year <= Number(currentYear)) {

            createYearlyExpenseSnapshot(String(year));

            year++;

        }

        lastProcessedExpenseYear = currentYear;

    }

    saveYearlyExpenseHistory();

    localStorage.setItem(
        "lastProcessedExpenseYear",
        lastProcessedExpenseYear
    );

}

function addYearlyExpense() {

    if (yearlyExpenses.length >= MAX_YEARLY_EXPENSES) {
        return;
    }

    const input = prompt("Enter a yearly expense name:");

    if (input === null) return;

    const name = input.trim();

    if (name === "") return;

    const expense = {
        id: crypto.randomUUID(),
        name: name,
        price: null
    };

    yearlyExpenses.push(expense);

    saveYearlyExpenses();

    renderYearlyExpenses();

}

function updateYearlyExpenseCount() {

    const count = yearlyExpenses.length;

    const limitReached = count >= MAX_YEARLY_EXPENSES;

    const counter = document.getElementById(
        "yearlyExpenseCount"
    );

    const addButton = document.getElementById(
        "addYearlyExpenseButton"
    );

    const message = document.getElementById(
        "yearlyExpenseLimitMessage"
    );

    counter.textContent =
        count + "/" + MAX_YEARLY_EXPENSES;

    counter.classList.toggle(
        "limitReached",
        limitReached
    );

    addButton.disabled = limitReached;

    message.textContent = limitReached
        ? "Maximum of 20 yearly expenses reached."
        : "";

}

function getSelectedYearlyExpense() {

    if (selectedYearlyExpenseIndex === null) {
        return null;
    }

    return yearlyExpenses[selectedYearlyExpenseIndex] || null;

}

function renameYearlyExpense() {

    const expense = getSelectedYearlyExpense();

    if (!expense) return;

    const input = prompt(
        "Enter a new expense name:",
        expense.name
    );

    if (input === null) return;

    const newName = input.trim();

    if (newName === "") return;

    if (newName === expense.name) return;

    expense.name = newName;

    // Update historical expense names

    Object.values(yearlyExpenseHistory).forEach(year => {

        if (year[expense.id]) {

            year[expense.id].name = newName;

        }

    });

    saveYearlyExpenses();

    saveYearlyExpenseHistory();

    renderYearlyExpenses();

    document.getElementById("yearlyExpenseTitle")
        .textContent = expense.name;

}

function updateYearlyExpensePrice() {

    const expense = getSelectedYearlyExpense();

    if (!expense) return;


    // Retrieve display elements

    const priceLabel = document.getElementById(
        "yearlyExpensePriceLabel"
    );

    const priceDisplay = document.getElementById(
        "yearlyExpensePrice"
    );

    const priceButton = document.getElementById(
        "setYearlyPriceButton"
    );

    const regularPriceInfo = document.getElementById(
        "yearlyRegularPriceInfo"
    );

    const regularPriceAmount = document.getElementById(
        "yearlyRegularPriceAmount"
    );

    const effectiveDate = document.getElementById(
        "yearlyRegularPriceEffectiveDate"
    );


    // Reset display elements

    priceLabel.textContent = "Yearly Cost";

    regularPriceInfo.hidden = true;

    regularPriceAmount.textContent = "";

    effectiveDate.textContent = "";


    // Handle unconfigured expenses

    if (expense.price === null) {

        priceDisplay.textContent = "Not set";

        priceButton.textContent = "Set Price";

        return;

    }


    // Retrieve current and future years

    const currentYear = getLocalYearKey();

    const nextYear = Number(currentYear) + 1;


    // Retrieve the current year's historical cost

    const snapshot =
        yearlyExpenseHistory[currentYear]?.[expense.id];

    const hasCurrentYearCost = Boolean(snapshot);

    const currentYearPrice = snapshot?.price ?? 0;

    const regularPrice = expense.price;


    // Display the current year's accounted cost

    priceDisplay.textContent =
        formatCurrency(currentYearPrice);

    priceButton.textContent = "Change Price";


    // No secondary information is needed
    // when both costs match

    if (
        hasCurrentYearCost &&
        currentYearPrice === regularPrice
    ) {

        return;

    }


    // Display scheduled cost information

    priceLabel.textContent =
        currentYear + " Cost";

    regularPriceAmount.textContent =
        "Regular cost: " +
        formatCurrency(regularPrice) +
        "/year";

    effectiveDate.textContent =
        (hasCurrentYearCost ? "Effective " : "Starting ") +
        nextYear;

    regularPriceInfo.hidden = false;

}


function openYearlyExpense(index) {

    const expense = yearlyExpenses[index];

    if (!expense) return;


    // Ensure yearly accounting is up to date

    processYearlyExpenseTransition();


    // Store the selected expense

    selectedYearlyExpenseIndex = index;


    // Populate the expense name

    document.getElementById("yearlyExpenseTitle")
        .textContent = expense.name;


    // Populate current and regular prices

    updateYearlyExpensePrice();


    // Open the individual expense screen

    showScreen("yearlyExpenseScreen");

}

function getApplicableYearlyExpensePrice(
    expenseId,
    yearKey = getLocalYearKey()
) {

    return yearlyExpenseHistory[yearKey]?.[expenseId]?.price ?? 0;

}

function updateYearlyPriceForm() {

    const expense = getSelectedYearlyExpense();

    if (!expense) return null;


    // Form elements

    const input = document.getElementById(
        "regularYearlyPriceInput"
    );

    const schedulePanel = document.getElementById(
        "yearlyPriceSchedulePanel"
    );

    const previewPanel = document.getElementById(
        "yearlyPricePreviewPanel"
    );

    const validationMessage = document.getElementById(
        "yearlyPriceValidationMessage"
    );

    const saveButton = document.getElementById(
        "saveYearlyPriceButton"
    );


    // Reset form state

    input.classList.remove("invalid");

    validationMessage.textContent = "";

    schedulePanel.hidden = true;

    previewPanel.hidden = true;

    saveButton.disabled = true;


    // Empty input

    if (input.value.trim() === "") {

        return null;

    }


    // Validate price

    const price = parseAllowanceInput(input.value);

    if (
        price === null ||
        !Number.isSafeInteger(price) ||
        price < 0
    ) {

        input.classList.add("invalid");

        validationMessage.textContent =
            "Please enter a valid yearly cost.";

        return null;

    }


    // Retrieve scheduling selection

    const selectedChoice = document.querySelector(
        'input[name="yearlyPriceScheduleChoice"]:checked'
    );

    const scheduleChoice = selectedChoice
        ? selectedChoice.value
        : "current";


    // Calculate applicable costs

    const currentYear = getLocalYearKey();

    const nextYear = Number(currentYear) + 1;

    const existingCurrentPrice =
        getApplicableYearlyExpensePrice(
            expense.id,
            currentYear
        );

    const currentYearPrice =
        scheduleChoice === "current"
            ? price
            : existingCurrentPrice;


    // Update preview labels

    document.getElementById(
        "yearlyPricePreviewCurrentYear"
    ).textContent = currentYear;

    document.getElementById(
        "yearlyPricePreviewNextYear"
    ).textContent = nextYear + " onward";


    // Update preview amounts

    document.getElementById(
        "yearlyPricePreviewCurrentAmount"
    ).textContent = formatCurrency(currentYearPrice);

    document.getElementById(
        "yearlyPricePreviewNextAmount"
    ).textContent = formatCurrency(price);


    // Display valid form

    schedulePanel.hidden = false;

    previewPanel.hidden = false;

    saveButton.disabled = false;


    // Return validated data

    return {

        regularPrice: price,

        currentYearPrice: currentYearPrice,

        scheduleChoice: scheduleChoice

    };

}

function formatYearlyPriceInput() {

    const input = document.getElementById(
        "regularYearlyPriceInput"
    );

    const price = parseAllowanceInput(input.value);

    if (
        price !== null &&
        Number.isSafeInteger(price) &&
        price >= 0
    ) {

        input.value = (price / 100).toFixed(2);

    }

    updateYearlyPriceForm();

}

function openYearlyPriceScreen() {

    const expense = getSelectedYearlyExpense();

    if (!expense) return;

    processYearlyExpenseTransition();

    const isFirstPrice = expense.price === null;

    const currentYear = getLocalYearKey();

    const nextYear = Number(currentYear) + 1;

    yearlyPriceFormYear = currentYear;


    // Screen heading and expense name

    document.getElementById("yearlyPriceScreenTitle")
        .textContent = isFirstPrice
            ? "Set Price"
            : "Change Price";

    document.getElementById("yearlyPriceExpenseName")
        .textContent = expense.name;


    // Populate the regular price

    const input = document.getElementById(
        "regularYearlyPriceInput"
    );

    input.value = isFirstPrice
        ? ""
        : (expense.price / 100).toFixed(2);

    input.classList.remove("invalid");


    // Scheduling panel heading

    document.getElementById("yearlyPriceScheduleTitle")
        .textContent = isFirstPrice
            ? "Apply Yearly Expense"
            : "Apply Changes";

    document.getElementById("yearlyPriceScheduleDescription")
        .textContent =
            "Choose when this yearly cost should take effect.";


    // Current year option

    document.getElementById("yearlyPriceCurrentTitle")
        .textContent = isFirstPrice
            ? "Include This Year"
            : "Effective Immediately";

    document.getElementById("yearlyPriceCurrentDescription")
        .textContent = isFirstPrice
            ? "Include the full cost in " + currentYear + "."
            : "Update the accounted cost for " + currentYear + ".";


    // Next year option

    document.getElementById("yearlyPriceNextTitle")
        .textContent = isFirstPrice
            ? "Start Next Year"
            : "Effective Next Year";

    document.getElementById("yearlyPriceNextDescription")
        .textContent = isFirstPrice
            ? "Begin accounting for this expense in " + nextYear + "."
            : "Keep the existing " + currentYear +
              " cost unchanged. Apply the new cost in " +
              nextYear + ".";


    // Default scheduling selection

    const defaultChoice = isFirstPrice
        ? "current"
        : "nextYear";

    document.querySelector(
        'input[name="yearlyPriceScheduleChoice"]' +
        '[value="' + defaultChoice + '"]'
    ).checked = true;


    // Reset validation and preview

    document.getElementById("yearlyPriceValidationMessage")
        .textContent = "";

    document.getElementById("yearlyPriceSchedulePanel")
        .hidden = isFirstPrice;

    document.getElementById("yearlyPricePreviewPanel")
        .hidden = true;

    document.getElementById("saveYearlyPriceButton")
        .disabled = true;


    // Open screen

    showScreen("yearlyPriceScreen");

    updateYearlyPriceForm();

}

function closeYearlyPriceScreen() {

    if (!getSelectedYearlyExpense()) {

        showScreen("yearlyScreen");

        return;

    }

    openYearlyExpense(selectedYearlyExpenseIndex);

}

function validateYearlyManagementYear(formYear) {

    const currentYear = getLocalYearKey();

    if (formYear === currentYear) {

        return true;

    }


    // Process any outstanding yearly transition

    processYearlyExpenseTransition();


    // Refresh the yearly expense displays

    renderYearlyExpenses();


    // Return to the appropriate expense screen

    if (getSelectedYearlyExpense()) {

        updateYearlyExpensePrice();

        showScreen("yearlyExpenseScreen");

    } else {

        showScreen("yearlyScreen");

    }


    // Notify the user

    alert(
        "The accounting year has changed. " +
        "Your unfinished changes were not saved. " +
        "Please reopen the expense management screen."
    );

    return false;

}

function saveYearlyPriceChanges() {

    if (!validateYearlyManagementYear(yearlyPriceFormYear)) {

    return;

}

    const expense = getSelectedYearlyExpense();

    if (!expense) return;


    // Ensure yearly accounting is up to date

    processYearlyExpenseTransition();


    // Retrieve validated price information

    const priceData = updateYearlyPriceForm();

    if (!priceData) return;


    const currentYear = getLocalYearKey();


    // Ensure the current year's snapshot exists

    if (!yearlyExpenseHistory[currentYear]) {

        createYearlyExpenseSnapshot(currentYear);

    }


    // Apply changes to the current year if selected

    if (priceData.scheduleChoice === "current") {

        yearlyExpenseHistory[currentYear][expense.id] = {

            name: expense.name,

            price: priceData.regularPrice

        };

    }


    // Update the regular yearly price

    expense.price = priceData.regularPrice;


    // Save permanent data

    saveYearlyExpenses();

    saveYearlyExpenseHistory();


    // Refresh the expense list

    renderYearlyExpenses();


    // Return to the individual expense screen

    closeYearlyPriceScreen();

}

function updateYearlyDeleteForm() {

    const expense = getSelectedYearlyExpense();

    if (!expense) return null;


    // Retrieve the current year's historical record

    const currentYear = getLocalYearKey();

    const snapshot =
        yearlyExpenseHistory[currentYear]?.[expense.id];

    const hasCurrentYearCost = Boolean(snapshot);

    const currentYearPrice = snapshot?.price ?? 0;


    // Retrieve the selected deletion option

    const selectedChoice = document.querySelector(
        'input[name="yearlyDeleteChoice"]:checked'
    );

    const deletionChoice = selectedChoice
        ? selectedChoice.value
        : "keep";


    // Determine whether to retain the historical record

    const keepCurrentYear =
        hasCurrentYearCost &&
        deletionChoice === "keep";


    // Calculate the preview amount

    const previewCurrentPrice = keepCurrentYear
        ? currentYearPrice
        : 0;


    // Update the current-year preview

    const currentPreview = document.getElementById(
        "yearlyDeletePreviewCurrentAmount"
    );

    currentPreview.textContent =
        formatCurrency(previewCurrentPrice);

    currentPreview.style.color = keepCurrentYear
        ? "#ffffff"
        : "#22c55e";


    // Future costs are always removed

    document.getElementById("yearlyDeletePreviewNextAmount")
        .textContent = formatCurrency(0);


    // Return deletion information

    return {

        keepCurrentYear: keepCurrentYear,

        currentYearPrice: previewCurrentPrice

    };

}

function openYearlyDeleteScreen() {

    const expense = getSelectedYearlyExpense();

    if (!expense) return;


    // Ensure yearly accounting is up to date

    processYearlyExpenseTransition();


    // Retrieve current and future years

    const currentYear = getLocalYearKey();

    const nextYear = Number(currentYear) + 1;

    yearlyDeleteFormYear = currentYear;


    // Retrieve the current year's historical record

    const snapshot =
        yearlyExpenseHistory[currentYear]?.[expense.id];

    const hasCurrentYearCost = Boolean(snapshot);

    const currentYearPrice = snapshot?.price ?? 0;


    // Populate expense name

    document.getElementById("yearlyDeleteExpenseName")
        .textContent = expense.name;


    // Populate current year's cost

    document.getElementById("yearlyDeleteCurrentCost")
        .textContent = hasCurrentYearCost
            ? formatCurrency(currentYearPrice)
            : expense.price === null
                ? "Not set"
                : "Not included";


    // Populate regular yearly cost

    document.getElementById("yearlyDeleteRegularCost")
        .textContent = expense.price === null
            ? ""
            : "Regular cost: " +
              formatCurrency(expense.price) +
              "/year";


    // Display scheduling options only when applicable

    document.getElementById("yearlyDeleteSchedulePanel")
        .hidden = !hasCurrentYearCost;


    // Populate scheduling descriptions

    document.getElementById("yearlyDeleteKeepDescription")
        .textContent =
            "Retain the accounted cost for " +
            currentYear +
            ", but remove this expense from future years.";

    document.getElementById("yearlyDeleteRemoveDescription")
        .textContent =
            "Remove the accounted cost for " +
            currentYear +
            " and all future years.";


    // Reset the default deletion choice

    document.querySelector(
        'input[name="yearlyDeleteChoice"][value="keep"]'
    ).checked = true;


    // Populate deletion preview labels

    document.getElementById("yearlyDeletePreviewCurrentYear")
        .textContent = currentYear;

    document.getElementById("yearlyDeletePreviewNextYear")
        .textContent = nextYear + " onward";


    // Populate default deletion preview

    const currentPreview = document.getElementById(
        "yearlyDeletePreviewCurrentAmount"
    );

    currentPreview.textContent =
        formatCurrency(currentYearPrice);

    currentPreview.style.color = hasCurrentYearCost
        ? "#ffffff"
        : "#22c55e";

    document.getElementById("yearlyDeletePreviewNextAmount")
        .textContent = formatCurrency(0);


    // Enable the confirmation button

    document.getElementById("confirmYearlyDeleteButton")
        .disabled = false;


    // Open deletion screen

    showScreen("yearlyDeleteScreen");

    updateYearlyDeleteForm();

}

function closeYearlyDeleteScreen() {

    if (!getSelectedYearlyExpense()) {

        showScreen("yearlyScreen");

        return;

    }

    openYearlyExpense(selectedYearlyExpenseIndex);

    

}

function confirmYearlyExpenseDeletion() {

    if (!validateYearlyManagementYear(yearlyDeleteFormYear)) {

    return;

}

    const expense = getSelectedYearlyExpense();

    if (!expense) return;


    // Ensure yearly accounting is up to date

    processYearlyExpenseTransition();


    // Retrieve the selected deletion behaviour

    const deletionData = updateYearlyDeleteForm();

    if (!deletionData) return;


    const currentYear = getLocalYearKey();


    // Remove the current year's cost if requested

    if (!deletionData.keepCurrentYear) {

        if (yearlyExpenseHistory[currentYear]) {

            delete yearlyExpenseHistory[currentYear][expense.id];

        }

    }


    // Remove the expense from the active list

    yearlyExpenses.splice(
        selectedYearlyExpenseIndex,
        1
    );


    // Clear the selected expense

    selectedYearlyExpenseIndex = null;


    // Save permanent data

    saveYearlyExpenses();

    saveYearlyExpenseHistory();


    // Refresh the Yearly Expenses list

    renderYearlyExpenses();


    // Return to the Yearly Expenses screen

    showScreen("yearlyScreen");

}

function getDeletedYearlyExpenseTotal(
    yearKey = getLocalYearKey()
) {

    // Retrieve the requested year's historical records

    const snapshot =
        yearlyExpenseHistory[yearKey] || {};


    // Create a set of all active expense IDs

    const activeExpenseIds = new Set(

        yearlyExpenses.map(
            expense => expense.id
        )

    );


    // Calculate costs belonging to deleted expenses

    return Object.entries(snapshot).reduce(

        (total, [expenseId, expense]) => {

            if (!activeExpenseIds.has(expenseId)) {

                return total + (expense.price ?? 0);

            }

            return total;

        },

        0

    );

}

function getRegularYearlyExpenseTotal() {

    return yearlyExpenses.reduce(

        (total, expense) =>
            total + (expense.price ?? 0),

        0

    );

}

function updateYearlyTotal() {

    // Retrieve current and future years

    const currentYear = getLocalYearKey();

    const nextYear = Number(currentYear) + 1;


    // Calculate both yearly totals

    const currentYearTotal =
        getYearlyExpenseTotal(currentYear);

    const regularYearlyTotal =
        getRegularYearlyExpenseTotal();


    // Retrieve display elements

    const totalLabel = document.getElementById(
        "yearlyTotalLabel"
    );

    const totalDisplay = document.getElementById(
        "yearlyTotal"
    );

    const totalFrequency = document.getElementById(
        "yearlyTotalFrequency"
    );

    const regularTotalInfo = document.getElementById(
        "yearlyRegularTotalInfo"
    );

    const regularTotalAmount = document.getElementById(
        "yearlyRegularTotalAmount"
    );

    const effectiveDate = document.getElementById(
        "yearlyRegularTotalEffectiveDate"
    );


    // Reset the display to its default state

    totalLabel.textContent = "Total Yearly Cost";

    totalDisplay.textContent =
        formatCurrency(currentYearTotal);

    totalFrequency.hidden = false;

    regularTotalInfo.hidden = true;

    regularTotalAmount.textContent = "";

    effectiveDate.textContent = "";

    // Retrieve retained deleted expense costs

const deletedExpenseTotal =
    getDeletedYearlyExpenseTotal(currentYear);


// Retrieve the deleted expense indicator

const deletedCostInfo = document.getElementById(
    "yearlyDeletedCostInfo"
);


// Reset the indicator

deletedCostInfo.hidden = true;

deletedCostInfo.textContent = "";


// Display retained deleted costs when applicable

if (deletedExpenseTotal > 0) {

    deletedCostInfo.textContent =
        "Includes " +
        formatCurrency(deletedExpenseTotal) +
        " from deleted expenses";

    deletedCostInfo.hidden = false;

}


    // No secondary total is needed when totals match

    if (currentYearTotal === regularYearlyTotal) {

        return;

    }


    // Display the current year's total

    totalLabel.textContent =
        currentYear + " Total";

    totalFrequency.hidden = true;


    // Display the regular yearly total

    regularTotalAmount.textContent =
        formatCurrency(regularYearlyTotal);

    effectiveDate.textContent =
        nextYear + " onward";

    regularTotalInfo.hidden = false;

}


function renderYearlyExpenses() {

    const list = document.getElementById(
        "yearlyExpenseList"
    );

    list.innerHTML = "";


    // Retrieve current and future years

    const currentYear = getLocalYearKey();

    const nextYear = Number(currentYear) + 1;


    yearlyExpenses.forEach((expense, index) => {


        // Retrieve the current year's accounted cost

        const snapshot =
            yearlyExpenseHistory[currentYear]?.[expense.id];

        const hasCurrentYearCost = Boolean(snapshot);

        const currentYearPrice = snapshot?.price ?? 0;


        // Create expense button

        const button = document.createElement("button");

        button.className =
            "expenseButton monthlyExpenseButton";


        // Create main expense row

        const mainRow = document.createElement("div");

        mainRow.className = "monthlyExpenseMainRow";


        // Expense name

        const name = document.createElement("span");

        name.className = "monthlyExpenseName";

        name.textContent = expense.name;


        // Current year's cost

        const price = document.createElement("span");

        price.className = "monthlyExpensePrice";

        price.textContent = expense.price === null
            ? "Not set"
            : formatCurrency(currentYearPrice);


        // Assemble main row

        mainRow.appendChild(name);

        mainRow.appendChild(price);

        button.appendChild(mainRow);


        // Display scheduled price information

        if (
            expense.price !== null &&
            (
                !hasCurrentYearCost ||
                currentYearPrice !== expense.price
            )
        ) {

            const scheduledInfo =
                document.createElement("div");

            scheduledInfo.className =
                "monthlyExpenseScheduledInfo";

            scheduledInfo.textContent =
                formatCurrency(expense.price) +
                " starting " +
                nextYear;

            button.appendChild(scheduledInfo);

        }


        // Connect individual expense navigation

        button.addEventListener("click", () => {

            openYearlyExpense(index);

        });


        // Add expense to the list

        list.appendChild(button);

    });


    // Update expense counter

    updateYearlyExpenseCount();

    updateYearlyTotal();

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


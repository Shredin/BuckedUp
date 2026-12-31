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

/* ========================================
   ONE TIME PURCHASES - DATA STORAGE
======================================== */

let otpAllowanceSettings = JSON.parse(
    localStorage.getItem("otpAllowanceSettings") ||
    '{"regularAllowance":null,"lastProcessedMonth":null}'
);

let otpAllowanceHistory = JSON.parse(
    localStorage.getItem("otpAllowanceHistory") || "{}"
);

let otpPurchases = JSON.parse(
    localStorage.getItem("otpPurchases") || "[]"
);

let lastProcessedExpenseMonth =
    localStorage.getItem("lastProcessedExpenseMonth");

// Daily Expenses V2

let dailyCategories = JSON.parse(
    localStorage.getItem("dailyCategories") || "[]"
);

/* ========================================
   QUICK PURCHASE DATA
======================================== */

const MAX_QUICK_PURCHASES = 8;

const QUICK_PURCHASE_STORAGE_KEY = "quickPurchases";

let quickPurchases = [];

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

let calendarMonthlyOTPExpanded = false;

let calendarMonthlyOTPRecordsExpanded = false;

let calendarYearlySummaryExpanded = false;

let calendarYearlyDailyExpanded = false;

let calendarYearlySSBExpanded = false;

let calendarYearlyExpensesExpanded = false;

let calendarYearlyOTPExpanded = false;

let calendarYearlyOTPMonthsExpanded = false;

let calendarYearlyOTPRecordsExpanded = false;

let selectedCalendarYear = null;

let dailyCategoryHistory = JSON.parse(
    localStorage.getItem("dailyCategoryHistory") || "{}"
);

let lastProcessedAllowanceMonth =
    localStorage.getItem("lastProcessedAllowanceMonth");

const MAX_DAILY_CATEGORIES = 20;

const MAX_PURCHASE_OPTIONS = 20;

const MAX_MONTHLY_EXPENSES = 20;

let isRecordingOTPPurchase = false;

let selectedMonthlyExpenseIndex = null;

let selectedOTPPurchaseId = null;

let otpEditReturnScreen = null;

let isDeletingOTPPurchase = false;

let otpAllowancePreviewMonth = null;

let otpAllowanceMonthChangePending = false;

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

    const row = document.createElement("div");

    row.className = "reorderableExpenseRow";

    row.dataset.expenseId = expense.id;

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


        row.appendChild(button);

row.appendChild(createExpenseDragHandle());

list.appendChild(row);

    });


        updateMonthlyExpenseCount();

    updateMonthlyTotal();


    // Enable drag-and-drop reordering.

    initializeExpenseReordering(
        list,
        (oldIndex, newIndex) => {

            const selectedExpense =
                getSelectedMonthlyExpense();

            const reordered = reorderExpenseArray(
                monthlyExpenses,
                oldIndex,
                newIndex
            );

            if (!reordered) {
                renderMonthlyExpenses();
                return;
            }

            try {

                saveMonthlyExpenses();

            } catch (error) {

                // Restore the original order if saving fails.

                reorderExpenseArray(
                    monthlyExpenses,
                    newIndex,
                    oldIndex
                );

                renderMonthlyExpenses();

                console.error(error);

                alert("Unable to save the new expense order.");

                return;

            }

            // Preserve the selected expense after reordering.

            if (selectedExpense) {

                selectedMonthlyExpenseIndex =
                    monthlyExpenses.indexOf(selectedExpense);

            }

            renderMonthlyExpenses();

        }
    );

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
    ? "var(--theme-text)"
    : "var(--theme-financial-green)";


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
).style.color = "var(--theme-text)";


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

    const row = document.createElement("div");

    row.className = "reorderableExpenseRow";

    row.dataset.expenseId = category.id;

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

                row.appendChild(button);

        row.appendChild(createExpenseDragHandle());

        list.appendChild(row);

    });

    

        updateDailyCategoryCount();

    updateDailyCurrentMonth();


    // Enable drag-and-drop reordering.

    initializeExpenseReordering(
        list,
        (oldIndex, newIndex) => {

            const reordered = reorderExpenseArray(
                dailyCategories,
                oldIndex,
                newIndex
            );

            if (!reordered) {
                renderDailyCategories();
                return;
            }

            try {

                saveDailyCategories();

            } catch (error) {

                // Restore the original order if saving fails.

                reorderExpenseArray(
                    dailyCategories,
                    newIndex,
                    oldIndex
                );

                renderDailyCategories();

                console.error(error);

                alert("Unable to save the new expense order.");

                return;

            }

            renderDailyCategories();

        }
    );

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

// Remove invalid Quick Purchase shortcuts

saveQuickPurchases(getQuickPurchases());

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

    const appDate = getAppDate();

    const details = getAllowanceMonthDetails(appDate);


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

    const isFirstAllowance =
        category.monthlyAllowance === null;

    let applyToCurrentMonth = true;


    // =====================================
    // EXISTING ALLOWANCE SCHEDULING
    // =====================================

    if (!isFirstAllowance) {

        schedulePanel.hidden = false;

        const scheduleChoice = document.querySelector(
            'input[name="allowanceScheduleChoice"]:checked'
        )?.value || "nextMonth";


        if (scheduleChoice === "nextMonth") {

            applyToCurrentMonth = false;

            currentMonthAllowance =
                getApplicableDailyAllowance(category.id);

        }

    }


    // =====================================
    // CURRENT MONTH ALLOWANCE OPTIONS
    // =====================================

    if (applyToCurrentMonth && details.currentDay > 1) {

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
            calculateProratedAllowance(
                allowance,
                appDate
            );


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

        row.className = "purchaseOptionRow reorderableExpenseRow";

row.dataset.expenseId = option.id;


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

        row.appendChild(createExpenseDragHandle());

        list.appendChild(row);

    });

        updatePurchaseOptionCount();

    document.getElementById(
        "dailyAllowanceRequiredMessage"
    ).hidden = getApplicableDailyAllowance(category.id) !== null;


    // Enable purchase option reordering.

    initializeExpenseReordering(
        list,
        (oldIndex, newIndex) => {

            const reordered = reorderExpenseArray(
                category.purchaseOptions,
                oldIndex,
                newIndex
            );

            if (!reordered) {
                renderPurchaseOptions();
                return;
            }

            try {

                saveDailyCategories();

            } catch (error) {

                // Restore the original order if saving fails.

                reorderExpenseArray(
                    category.purchaseOptions,
                    newIndex,
                    oldIndex
                );

                renderPurchaseOptions();

                console.error(error);

                alert("Unable to save the new purchase option order.");

                return;

            }

            renderPurchaseOptions();

        }
    );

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

    // Remove invalid Quick Purchase shortcuts

saveQuickPurchases(getQuickPurchases());


    // Return to the category screen

    closePurchaseOptionScreen();

}

function recordDailyPurchase(optionId) {

    return recordDailyPurchaseForCategory(
        selectedDailyCategoryId,
        optionId
    );

}


function recordDailyPurchaseForCategory(
    categoryId,
    optionId,
    expectedPrice = null
) {

    checkDailyDateTransition();

    const category = dailyCategories.find(
        item => item.id === categoryId
    );

    if (!category) return null;


    // Require a monthly allowance.

    if (
        getApplicableDailyAllowance(category.id) === null
    ) {

        alert("Set a monthly allowance first.");

        return null;

    }


    // Resolve the current purchase option.

    const option = category.purchaseOptions.find(
        item => item.id === optionId
    );

    if (!option) return null;


    // Validate the purchase price.

    if (
        !Number.isSafeInteger(option.price) ||
        option.price <= 0
    ) {

        alert("This purchase has an invalid price.");

        return null;

    }


    // Prevent recording a different price
    // from the one displayed on the wheel.

    if (
        expectedPrice !== null &&
        option.price !== expectedPrice
    ) {

        alert(
            "The purchase price has changed. Please try again."
        );

        return null;

    }


    // Get today's activity.

    const dateKey = getLocalDateKey();

    const existingActivity = getDailyCategoryActivity(
        category.id,
        dateKey
    );


    // Respect No Purchase Today declarations.

    if (existingActivity?.noSpend) {

        alert(
            `${category.name} is marked No Purchase Today. ` +
            "Undo that declaration before recording a purchase."
        );

        return null;

    }


    // Back up today's activity in case saving fails.

    const previousDay = dailyActivity[dateKey]
        ? JSON.parse(
            JSON.stringify(dailyActivity[dateKey])
        )
        : null;


    // Create the purchase record.

    const purchase = {

        id: crypto.randomUUID(),

        optionId: option.id,

        name: option.name,

        price: option.price,

        timestamp: new Date().toISOString()

    };


    try {

        const activity = getDailyCategoryActivity(
            category.id,
            dateKey,
            true
        );

        activity.purchases.push(purchase);

        saveDailyActivity();

    } catch (error) {

        // Restore the original activity.

        if (previousDay === null) {

            delete dailyActivity[dateKey];

        } else {

            dailyActivity[dateKey] = previousDay;

        }

        console.error(
            "Unable to record daily purchase:",
            error
        );

        alert(
            "Unable to save purchase. Please try again."
        );

        return null;

    }


    // Refresh existing Daily Expense displays.

    try {

        updateDailyCategoryScreen();

        renderDailyCategories();

    } catch (error) {

        console.error(
            "Purchase saved, but display refresh failed:",
            error
        );

    }


    // Return the successfully saved purchase.

    return {

        categoryId: category.id,

        categoryName: category.name,

        dateKey,

        ...purchase

    };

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

    processOTPMonthlyTransition();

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

    // Refresh OTP displays

updateOTPMenu();

updateOTPAllowanceSettingsDisplay();

updateOTPRemainingAllowance();

// Refresh OTP allowance preview after a monthly transition

if (
    monthChanged &&
    document.getElementById("otpSettingsScreen")
        .classList.contains("active")
) {

    updateOTPAllowancePreview();

    showOTPAllowanceMonthChangeWarning();

}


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

    updateQuickPurchaseConfig();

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


    // Prevent calendar navigation during
    // purchase editing or deletion

    if (
        activeScreen.id === "otpEditScreen" ||
        activeScreen.id === "otpDeleteScreen" ||
        activeScreen.id === "dailyPurchaseEditScreen" ||
        activeScreen.id === "dailyPurchaseDeleteScreen"
    ) {

        return;

    }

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

    const activeScreen =
        document.querySelector(".screen.active");


    // Hide calendar button during OTP management

    const hideCalendarButton =
    activeScreen?.id === "otpEditScreen" ||
    activeScreen?.id === "otpDeleteScreen" ||
    activeScreen?.id === "dailyPurchaseEditScreen" ||
    activeScreen?.id === "dailyPurchaseDeleteScreen";

    button.style.display =
        hideCalendarButton ? "none" : "";


    // Existing calendar button behaviour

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

// Add One Time Purchase indicator

if (hasOTPPurchases(dateKey)) {

    const otpIndicator = document.createElement("span");

    otpIndicator.className = "calendarOTPIndicator";

    otpIndicator.setAttribute("aria-hidden", "true");

    button.appendChild(otpIndicator);

}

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
    }) +
    (
        hasOTPPurchases(dateKey)
            ? ", One Time Purchase recorded"
            : ""
    )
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


    // Calculate regular Daily Expense spending

const dailyExpenseSpending = records.reduce(
    (total, activity) => {

        return total + activity.purchases.reduce(
            (subtotal, purchase) =>
                subtotal + purchase.price,
            0
        );

    },
    0
);


// Calculate One Time Purchase spending

const otpSpending = getOTPDailySpending(dateKey);


// Calculate combined daily spending

const totalSpending =
    dailyExpenseSpending + otpSpending;


   // No regular Daily Expense activity

if (!hasActivity) {

    if (hasOTPPurchases(dateKey)) {

        addCalendarDetailElement(
            panel,
            "h2",
            "calendarDetailsHeading",
            "Daily Spending"
        );

        // Display combined spending total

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
            "No Daily Expense category activity "
            + "was recorded for this day."
        );

        renderCalendarDailyOTP(panel, dateKey);

    } else {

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

    }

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

    row.dataset.purchaseId = purchase.id;

    categoryPanel.appendChild(row);


    // Purchase name

    addCalendarDetailElement(
        row,
        "span",
        "calendarDetailsPurchaseName",
        purchase.name
    );


    // Purchase price

    addCalendarDetailElement(
        row,
        "span",
        "calendarDetailsPurchasePrice",
        formatCurrency(purchase.price)
    );


    // Purchase management button

    row.appendChild(
        createDailyPurchaseEditButton(
            dateKey,
            categoryId,
            purchase
        )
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


    // Display One Time Purchases

    renderCalendarDailyOTP(panel, dateKey);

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

    const currentYear =
        String(getLocalYearKey());


    // Retrieve all four accounting systems

    const daily =
        getCalendarYearlyDailyData(yearKey);

    const ssb =
        getCalendarYearlySSBData(yearKey);

    const yearly =
        getCalendarYearlyExpenseData(yearKey);

    const otp =
        getCalendarYearlyOTPData(yearKey);


    // Calculate projected annual budget and expenses

    const projectedAnnualBudget =

        daily.totalAllowance +

        ssb.totalCost +

        yearly.totalCost +

        otp.totalAllowance;


    // Calculate total accounted spending

    const totalAccountedSpending =

        daily.totalSpent +

        ssb.accountedCost +

        yearly.accountedCost +

        otp.totalSpent;


    // Calculate total recorded budget and expenses

    const recordedAnnualBudget =

        daily.recordedAllowance +

        ssb.accountedCost +

        yearly.accountedCost +

        otp.recordedAllowance;


    // Calculate future projected budget and expenses

    const futureProjectedBudget =

        daily.projectedAllowance +

        ssb.projectedCost +

        otp.projectedAllowance;


    // Identify incomplete accounting information

    const hasMissingValues =

        daily.hasMissingAllowances ||

        ssb.hasMissingPrices ||

        yearly.hasMissingPrices ||

        otp.hasMissingAllowances;


    // Determine whether the year contains records

    const hasRecords =

        daily.categories.length > 0 ||

        ssb.expenses.length > 0 ||

        yearly.expenses.length > 0 ||

        otp.hasRecords;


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

        otp: otp,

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


    // OTP allowance history

    Object.keys(otpAllowanceHistory)
        .forEach(monthKey => {

            recordedYears.add(
                Number(monthKey.slice(0, 4))
            );

        });


    // OTP purchase history

    otpPurchases.forEach(purchase => {

        recordedYears.add(
            Number(purchase.date.slice(0, 4))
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


    // Combined monthly accounting

const combinedData =
    getCalendarCombinedMonthlyData(monthKey);


// Render combined financial overview

renderCalendarCombinedMonthlyOverview(
    panel,
    combinedData
);


// Retrieve existing Daily Expense summary

const data = combinedData.daily;


   // No Daily Expense records

if (data.categories.length === 0) {

    const ssbData =
        getCalendarMonthlySSBData(monthKey);

    const otpData =
        getCalendarMonthlyOTPData(monthKey);


    if (ssbData.hasRecords || otpData.hasRecords) {

        addCalendarDetailElement(
            panel,
            "div",
            "calendarDetailsMessage",
            "No daily expense records for this month."
        );

        renderCalendarMonthlySSB(panel, monthKey);

        renderCalendarMonthlyOTP(panel, monthKey);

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

addCalendarDetailElement(
    panel,
    "h3",
    "calendarMonthlyDailyHeading",
    "Daily Expenses"
);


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

    renderCalendarMonthlyOTP(panel, monthKey);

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


    // Retrieve all four accounting systems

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


    // Daily Expenses

    renderCalendarYearlyDaily(
        container,
        data.daily
    );


    // Subscriptions, Services & Bills

    renderCalendarYearlySSB(
        container,
        data.ssb
    );


    // Yearly Expenses

    renderCalendarYearlyExpenses(
        container,
        data.yearly
    );


    // One Time Purchases

    renderCalendarYearlyOTP(
        container,
        data.otp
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
    ? "var(--theme-text)"
    : "var(--theme-financial-green)";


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
    ? "var(--theme-text)"
    : "var(--theme-financial-green)";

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

                const row = document.createElement("div");

        row.className = "reorderableExpenseRow";

        row.dataset.expenseId = expense.id;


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


                // Add expense and drag handle to the row

        row.appendChild(button);

        row.appendChild(createExpenseDragHandle());

        list.appendChild(row);

    });


        // Update expense counter

    updateYearlyExpenseCount();

    updateYearlyTotal();


    // Enable drag-and-drop reordering.

    initializeExpenseReordering(
        list,
        (oldIndex, newIndex) => {

            const selectedExpense =
                getSelectedYearlyExpense();

            const reordered = reorderExpenseArray(
                yearlyExpenses,
                oldIndex,
                newIndex
            );

            if (!reordered) {
                renderYearlyExpenses();
                return;
            }

            try {

                saveYearlyExpenses();

            } catch (error) {

                // Restore the original order if saving fails.

                reorderExpenseArray(
                    yearlyExpenses,
                    newIndex,
                    oldIndex
                );

                renderYearlyExpenses();

                console.error(error);

                alert("Unable to save the new expense order.");

                return;

            }

            // Preserve the selected expense after reordering.

            if (selectedExpense) {

                selectedYearlyExpenseIndex =
                    yearlyExpenses.indexOf(selectedExpense);

            }

            renderYearlyExpenses();

        }
    );

}

/* ========================================
   ONE TIME PURCHASES - NAVIGATION
======================================== */

let otpSettingsReturnScreen = "homeScreen";

function openOTPSettingsScreen() {

    const activeScreen =
    document.querySelector(".screen.active");

otpSettingsReturnScreen =
    activeScreen?.id === "otpPurchaseScreen"
        ? "otpPurchaseScreen"
        : "homeScreen";

    // Reset allowance preview transition protection

otpAllowancePreviewMonth = null;

clearOTPAllowanceMonthChangeWarning();

    processOTPMonthlyTransition();

updateOTPMenu();

    const allowanceInput =
        document.getElementById("otpAllowanceInput");

    allowanceInput.value = "";

    allowanceInput.classList.remove(
        "allowanceInputInvalid"
    );

    document.getElementById(
        "otpAllowanceValidationMessage"
    ).textContent = "";

    document.getElementById(
        "otpAllowanceTimingPanel"
    ).hidden = true;

    document.getElementById(
        "otpAllowancePreviewPanel"
    ).hidden = true;

    document.getElementById(
        "saveOTPAllowanceButton"
    ).disabled = true;

    document.querySelector(
        'input[name="otpAllowanceTiming"][value="next"]'
    ).checked = true;

    updateOTPAllowanceSettingsDisplay();

    showScreen("otpSettingsScreen");

}

function returnToOTPPurchaseScreen() {

    processOTPMonthlyTransition();

    updateOTPMenu();

    updateOTPRemainingAllowance();

    showScreen("otpPurchaseScreen");

    validateOTPPurchaseInput();

}


function closeOTPSettingsScreen() {

    if (
        otpSettingsReturnScreen === "otpPurchaseScreen" &&
        hasOTPAllowance()
    ) {

        returnToOTPPurchaseScreen();

    } else {

        showScreen("homeScreen");

    }

}


function openOTPPurchaseScreen() {

    processOTPMonthlyTransition();

updateOTPMenu();

if (!hasOTPAllowance()) {

    openOTPSettingsScreen();

    return;

}

    const nameInput =
        document.getElementById("otpPurchaseNameInput");

    const costInput =
        document.getElementById("otpPurchaseCostInput");

    nameInput.value = "";
    costInput.value = "";

    nameInput.classList.remove("otpInputInvalid");
    costInput.classList.remove("otpInputInvalid");

    document.getElementById(
        "otpPurchaseValidationMessage"
    ).textContent = "";

    const successMessage =
        document.getElementById(
            "otpPurchaseSuccessMessage"
        );

    successMessage.textContent = "";
    successMessage.hidden = true;

    document.getElementById(
        "confirmOTPPurchaseButton"
    ).disabled = true;

    updateOTPRemainingAllowance();

    showScreen("otpPurchaseScreen");

}

/* ========================================
   ONE TIME PURCHASES - SAVE FUNCTIONS
======================================== */

function saveOTPAllowanceSettings() {

    localStorage.setItem(
        "otpAllowanceSettings",
        JSON.stringify(otpAllowanceSettings)
    );

}


function saveOTPAllowanceHistory() {

    localStorage.setItem(
        "otpAllowanceHistory",
        JSON.stringify(otpAllowanceHistory)
    );

}


function saveOTPPurchases() {

    localStorage.setItem(
        "otpPurchases",
        JSON.stringify(otpPurchases)
    );

}

/* ========================================
   ONE TIME PURCHASES - ACCOUNTING
======================================== */

function getOTPRegularAllowance() {

    return otpAllowanceSettings.regularAllowance;

}


function getOTPMonthlyAllowance(
    monthKey = getLocalMonthKey()
) {

    return otpAllowanceHistory[monthKey] ?? null;

}


function hasOTPAllowance(
    monthKey = getLocalMonthKey()
) {

    return getOTPMonthlyAllowance(monthKey) !== null;

}


function getOTPDailyPurchases(
    dateKey = getLocalDateKey()
) {

    return otpPurchases.filter(
        purchase => purchase.date === dateKey
    );

}


function getOTPMonthlyPurchases(
    monthKey = getLocalMonthKey()
) {

    return otpPurchases.filter(
        purchase => purchase.date.slice(0, 7) === monthKey
    );

}


function getOTPDailySpending(
    dateKey = getLocalDateKey()
) {

    return getOTPDailyPurchases(dateKey).reduce(
        (total, purchase) => total + purchase.price,
        0
    );

}


function getOTPMonthlySpending(
    monthKey = getLocalMonthKey()
) {

    return getOTPMonthlyPurchases(monthKey).reduce(
        (total, purchase) => total + purchase.price,
        0
    );

}


function getOTPRemainingAllowance(
    monthKey = getLocalMonthKey()
) {

    const allowance = getOTPMonthlyAllowance(monthKey);

    if (allowance === null) {
        return null;
    }

    return allowance - getOTPMonthlySpending(monthKey);

}


function getOTPMonthlyPercentage(
    monthKey = getLocalMonthKey()
) {

    const allowance = getOTPMonthlyAllowance(monthKey);

    if (allowance === null || allowance === 0) {
        return null;
    }

    const spent = getOTPMonthlySpending(monthKey);

    return (spent / allowance) * 100;

}

/* ========================================
   ONE TIME PURCHASES - ALLOWANCE VALIDATION
======================================== */

function validateOTPAllowanceInput() {

    const input = document.getElementById(
        "otpAllowanceInput"
    );

    const message = document.getElementById(
        "otpAllowanceValidationMessage"
    );

    const saveButton = document.getElementById(
        "saveOTPAllowanceButton"
    );

    const rawValue = input.value.trim();

    // Reset validation state

    input.classList.remove("allowanceInputInvalid");

    message.textContent = "";

    saveButton.disabled = true;


    // Empty input

    if (rawValue === "") {
        return false;
    }


    // Parse allowance into integer cents

    const allowance = parseAllowanceInput(rawValue);


    // Invalid allowance

    if (
        allowance === null ||
        !Number.isSafeInteger(allowance) ||
        allowance < 0
    ) {

        input.classList.add("allowanceInputInvalid");

        message.textContent =
            "Please enter a valid allowance with up to two decimal places.";

        return false;

    }


    // Valid allowance

    saveButton.disabled = false;

    return true;

}

/* ========================================
   ONE TIME PURCHASES - ALLOWANCE PREVIEW
======================================== */

function updateOTPAllowancePreview() {

    const previewMonth = getLocalMonthKey();


    if (
        otpAllowancePreviewMonth !== null &&
        otpAllowancePreviewMonth !== previewMonth
    ) {

        processOTPMonthlyTransition();

        updateOTPAllowanceSettingsDisplay();

        showOTPAllowanceMonthChangeWarning();

    }


    otpAllowancePreviewMonth = previewMonth;

    const input = document.getElementById(
        "otpAllowanceInput"
    );

    const timingPanel = document.getElementById(
        "otpAllowanceTimingPanel"
    );

    const previewPanel = document.getElementById(
        "otpAllowancePreviewPanel"
    );

    const currentAmount = document.getElementById(
        "otpPreviewCurrentAmount"
    );

    const nextAmount = document.getElementById(
        "otpPreviewNextAmount"
    );


    // Hide panels when input is invalid

    if (!validateOTPAllowanceInput()) {

        timingPanel.hidden = true;
        previewPanel.hidden = true;

        return;

    }


    // Retrieve allowance values

    const newAllowance = parseAllowanceInput(
        input.value.trim()
    );

    const currentAllowance =
        getOTPMonthlyAllowance();

    const isFirstSetup =
        getOTPRegularAllowance() === null;


    // First-time setup does not require timing options

    timingPanel.hidden = isFirstSetup;


    // Determine when the change takes effect

    const selectedTiming = document.querySelector(
        'input[name="otpAllowanceTiming"]:checked'
    ).value;

    const applyImmediately =
        isFirstSetup || selectedTiming === "current";


    // Calculate preview amounts

    const previewCurrentAllowance =
        applyImmediately
            ? newAllowance
            : currentAllowance;


    // Update preview display

    currentAmount.textContent =
        previewCurrentAllowance === null
            ? "Not set"
            : formatCurrency(previewCurrentAllowance);

    nextAmount.textContent =
        formatCurrency(newAllowance);

    previewPanel.hidden = false;

}

function updateOTPAllowanceSettingsDisplay() {

    const currentAllowance =
        getOTPMonthlyAllowance();

    const regularAllowance =
        getOTPRegularAllowance();

    const currentDisplay = document.getElementById(
        "otpCurrentAllowance"
    );

    const regularInfo = document.getElementById(
        "otpRegularAllowanceInfo"
    );


    // Current month's allowance

    currentDisplay.textContent =
        currentAllowance === null
            ? "Not set"
            : formatCurrency(currentAllowance);


    // Display scheduled allowance changes

    if (
        regularAllowance !== null &&
        regularAllowance !== currentAllowance
    ) {

        regularInfo.textContent =
            "Starting next month: " +
            formatCurrency(regularAllowance);

        regularInfo.hidden = false;

    } else {

        regularInfo.textContent = "";

        regularInfo.hidden = true;

    }

}

/* ========================================
   ONE TIME PURCHASES - MONTHLY SNAPSHOTS
======================================== */

function createOTPMonthlyAllowanceSnapshot(monthKey) {

    if (
        Object.prototype.hasOwnProperty.call(
            otpAllowanceHistory,
            monthKey
        )
    ) {
        return;
    }

    const regularAllowance =
        getOTPRegularAllowance();

    if (regularAllowance === null) {
        return;
    }

    otpAllowanceHistory[monthKey] =
        regularAllowance;

}


function processOTPMonthlyTransition() {

    const currentMonth = getLocalMonthKey();

    const regularAllowance =
        getOTPRegularAllowance();

    const lastProcessedMonth =
        otpAllowanceSettings.lastProcessedMonth;


    // No allowance configured

    if (regularAllowance === null) {
        return;
    }


    // First monthly snapshot

    if (lastProcessedMonth === null) {

        createOTPMonthlyAllowanceSnapshot(
            currentMonth
        );

        otpAllowanceSettings.lastProcessedMonth =
            currentMonth;

    }


    // Process any missed months

    else if (lastProcessedMonth < currentMonth) {

        let monthKey = getNextMonthKey(
            lastProcessedMonth
        );

        while (monthKey <= currentMonth) {

            createOTPMonthlyAllowanceSnapshot(
                monthKey
            );

            monthKey = getNextMonthKey(monthKey);

        }

        otpAllowanceSettings.lastProcessedMonth =
            currentMonth;

    }


    saveOTPAllowanceHistory();

    saveOTPAllowanceSettings();

}

/* ========================================
   ONE TIME PURCHASES - SAVE ALLOWANCE
======================================== */

function saveOTPAllowance() {

    // Protect against a stale allowance preview

if (
    otpAllowancePreviewMonth !== getLocalMonthKey()
) {

    processOTPMonthlyTransition();

    updateOTPAllowanceSettingsDisplay();

    updateOTPAllowancePreview();

    showOTPAllowanceMonthChangeWarning();

    return;

}


// Require acknowledgement after a month change

if (otpAllowanceMonthChangePending) {

    clearOTPAllowanceMonthChangeWarning();

    return;

}

    if (!validateOTPAllowanceInput()) {
        return;
    }


    // Process elapsed months using the old allowance

    processOTPMonthlyTransition();


    // Retrieve the new allowance

    const input = document.getElementById(
        "otpAllowanceInput"
    );

    const newAllowance = parseAllowanceInput(
        input.value.trim()
    );

    const currentMonth = getLocalMonthKey();

    const isFirstSetup =
        getOTPRegularAllowance() === null;


    // Determine effective date

    const selectedTiming = document.querySelector(
        'input[name="otpAllowanceTiming"]:checked'
    ).value;

    const applyImmediately =
        isFirstSetup || selectedTiming === "current";


    // Update the regular allowance

    otpAllowanceSettings.regularAllowance =
        newAllowance;


    // Update the current month when applicable

    if (applyImmediately) {

        otpAllowanceHistory[currentMonth] =
            newAllowance;

    }


    // Record the processed month

    otpAllowanceSettings.lastProcessedMonth =
        currentMonth;


    // Permanently save allowance information

    saveOTPAllowanceSettings();

saveOTPAllowanceHistory();


// Refresh OTP displays

refreshOTPDisplays();


// Return to the purchase recording screen

if (isFirstSetup) {

    openOTPPurchaseScreen();

} else {

    returnToOTPPurchaseScreen();

}

}

/* ========================================
   ONE TIME PURCHASES - DISPLAY FUNCTIONS
======================================== */

function updateOTPMenu() {

    const recordButton = document.getElementById(
        "recordOTPButton"
    );

    recordButton.disabled = false;

}

function updateOTPRemainingAllowance() {

    const display = document.getElementById(
        "otpRemainingAllowance"
    );

    const remaining = getOTPRemainingAllowance();


    // Reset previous colour styling

    display.classList.remove(
        "budgetRemaining",
        "budgetReached",
        "budgetExceeded",
        "budgetUnset"
    );


    // No allowance configured

    if (remaining === null) {

        display.textContent = "Not set";

        display.classList.add("budgetUnset");

        return;

    }


    // Display remaining allowance

    display.textContent = formatCurrency(remaining);


    // Apply appropriate colour

    if (remaining > 0) {

        display.classList.add("budgetRemaining");

    } else if (remaining === 0) {

        display.classList.add("budgetReached");

    } else {

        display.classList.add("budgetExceeded");

    }

}

function refreshOTPDisplays() {

    // Refresh OTP menu and allowance information

    updateOTPMenu();

    updateOTPAllowanceSettingsDisplay();

    updateOTPRemainingAllowance();


    // Refresh the Spending Calendar

    renderCalendar();


    // Refresh the selected calendar date

    renderCalendarDayDetails(
        selectedCalendarDate
    );

}

/* ========================================
   ONE TIME PURCHASES - PURCHASE VALIDATION
======================================== */

function validateOTPPurchaseInput() {

    const nameInput = document.getElementById(
        "otpPurchaseNameInput"
    );

    const costInput = document.getElementById(
        "otpPurchaseCostInput"
    );

    const message = document.getElementById(
        "otpPurchaseValidationMessage"
    );

    const successMessage = document.getElementById(
        "otpPurchaseSuccessMessage"
    );

    const recordButton = document.getElementById(
        "confirmOTPPurchaseButton"
    );


    // Reset validation state

    nameInput.classList.remove("otpInputInvalid");

    costInput.classList.remove("otpInputInvalid");

    message.textContent = "";

    successMessage.textContent = "";

    successMessage.hidden = true;

    recordButton.disabled = true;


    // Retrieve input values

    const name = nameInput.value.trim();

    const rawCost = costInput.value.trim();

    const cost = parseAllowanceInput(rawCost);

    const errors = [];


    // Validate purchase name

    if (name.length > 100) {

        nameInput.classList.add("otpInputInvalid");

        errors.push(
            "Purchase name cannot exceed 100 characters."
        );

    }


    // Validate purchase cost

    if (
        rawCost !== "" &&
        (
            cost === null ||
            !Number.isSafeInteger(cost) ||
            cost <= 0
        )
    ) {

        costInput.classList.add("otpInputInvalid");

        errors.push(
            "Please enter a valid cost greater than $0.00."
        );

    }


    // Display validation errors

    if (errors.length > 0) {

        message.textContent = errors.join(" ");

        return false;

    }


    // Require both fields

    if (name === "" || rawCost === "") {

        return false;

    }


    // Require a configured monthly allowance

    if (!hasOTPAllowance()) {

        message.textContent =
            "Please configure a monthly allowance first.";

        return false;

    }


    // Valid purchase

    recordButton.disabled = false;

    return true;

}

/* ========================================
   ONE TIME PURCHASES - RECORD PURCHASE
======================================== */

function recordOTPPurchase() {

    // Prevent overlapping submissions

    if (isRecordingOTPPurchase) {
        return;
    }

    isRecordingOTPPurchase = true;

    const nameInput = document.getElementById(
        "otpPurchaseNameInput"
    );

    const costInput = document.getElementById(
        "otpPurchaseCostInput"
    );

    const recordButton = document.getElementById(
        "confirmOTPPurchaseButton"
    );

    const validationMessage = document.getElementById(
        "otpPurchaseValidationMessage"
    );

    const successMessage = document.getElementById(
        "otpPurchaseSuccessMessage"
    );

    try {

        // Ensure current allowance exists

        processOTPMonthlyTransition();


        // Validate purchase information

        if (!validateOTPPurchaseInput()) {
            return;
        }


        // Disable button during processing

        recordButton.disabled = true;


        // Create purchase record

        const purchase = {
            id: crypto.randomUUID(),
            date: getLocalDateKey(),
            name: nameInput.value.trim(),
            price: parseAllowanceInput(
                costInput.value.trim()
            )
        };


        // Add purchase to storage

        otpPurchases.push(purchase);

        try {

            saveOTPPurchases();

        } catch (error) {

            // Remove unsaved purchase

            otpPurchases.pop();

            throw error;

        }


        // Clear purchase form

        nameInput.value = "";

        costInput.value = "";


        // Reset validation state

        validateOTPPurchaseInput();


        // Refresh financial displays

        refreshOTPDisplays();


        // Display purchase confirmation

        successMessage.textContent =
            purchase.name +
            " — " +
            formatCurrency(purchase.price) +
            " recorded successfully!";

        successMessage.hidden = false;

    } catch (error) {

        // Restore validation and allow retry
        // when the input fields are still populated

        validateOTPPurchaseInput();

        validationMessage.textContent =
            "An error occurred while processing the purchase. Please check your records before trying again.";

        console.error(
            "OTP purchase processing failed:",
            error
        );

    } finally {

        // Always release the processing lock

        isRecordingOTPPurchase = false;

    }

}

/* ========================================
   ONE TIME PURCHASES - CALENDAR INTEGRATION
======================================== */

function hasOTPPurchases(dateKey) {

    return getOTPDailyPurchases(dateKey).length > 0;

}

/* ========================================
   ONE TIME PURCHASES - DAILY ACCOUNTING
======================================== */

function getCalendarDailyOTPData(dateKey) {

    // Retrieve purchases for selected date

    const purchases = getOTPDailyPurchases(dateKey);


    // Display most recently recorded purchases first

    const sortedPurchases = [...purchases].reverse();


    // Calculate total spending

    const totalSpent = purchases.reduce(
        (total, purchase) => total + purchase.price,
        0
    );


    // Return daily accounting information

    return {
        date: dateKey,

        purchases: sortedPurchases,

        purchaseCount: purchases.length,

        totalSpent: totalSpent,

        hasRecords: purchases.length > 0
    };

}

/* ========================================
   ONE TIME PURCHASES - DAILY DETAILS
======================================== */

function renderCalendarDailyOTP(parent, dateKey) {

    const data = getCalendarDailyOTPData(dateKey);


    // Hide section when no purchases exist

    if (!data.hasRecords) {
        return;
    }


    // Create OTP section

    const section = document.createElement("div");

    section.className =
        "calendarDetailsCategory calendarDailyOTPSection";

    parent.appendChild(section);


    // Create section header

    const header = document.createElement("div");

    header.className =
        "calendarDetailsCategoryHeader";

    section.appendChild(header);


    // Section title

    addCalendarDetailElement(
        header,
        "span",
        "calendarDetailsCategoryName",
        "One Time Purchases"
    );


    // Total OTP spending

    addCalendarDetailElement(
        header,
        "span",
        "calendarDetailsCategoryTotal calendarRedText",
        formatCurrency(data.totalSpent)
    );


    // Purchase count

    addCalendarDetailElement(
        section,
        "div",
        "calendarDetailsCategoryStatus calendarMutedText",
        data.purchaseCount +
        (data.purchaseCount === 1
            ? " purchase"
            : " purchases")
    );


    // Display individual purchases

data.purchases.forEach(purchase => {

    const row = document.createElement("div");

    row.className =
        "calendarDetailsPurchase calendarDailyOTPPurchase";

    row.dataset.purchaseId = purchase.id;

    section.appendChild(row);


    // Purchase card header

    const purchaseHeader =
        document.createElement("div");

    purchaseHeader.className =
        "otpPurchaseCardHeader";

    row.appendChild(purchaseHeader);


    // Purchase name

    addCalendarDetailElement(
        purchaseHeader,
        "span",
        "calendarDetailsPurchaseName",
        purchase.name
    );


    // Pencil button

    purchaseHeader.appendChild(
        createOTPEditButton(purchase)
    );


    // Purchase cost

    addCalendarDetailElement(
        row,
        "span",
        "calendarDetailsPurchasePrice",
        formatCurrency(purchase.price)
    );

});

}

/* ========================================
   ONE TIME PURCHASE - SELECTION
======================================== */

function getOTPPurchaseById(purchaseId) {

    return otpPurchases.find(
        purchase => purchase.id === purchaseId
    ) ?? null;

}


function getSelectedOTPPurchase() {

    return getOTPPurchaseById(
        selectedOTPPurchaseId
    );

}


function formatOTPPurchaseDate(dateKey) {

    const [year, month, day] =
        dateKey.split("-").map(Number);

    const date = new Date(
        year,
        month - 1,
        day
    );

    return date.toLocaleDateString("en-CA", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });

}

function openOTPEditScreen(purchaseId) {

    const purchase =
        getOTPPurchaseById(purchaseId);


    // Prevent opening a nonexistent purchase

    if (!purchase) {
        return;
    }


    // Remember selected purchase and source screen

    selectedOTPPurchaseId = purchase.id;

    otpEditReturnScreen =
        document.querySelector(
            ".screen.active"
        )?.id || "calendarScreen";


    // Retrieve form elements

    const nameInput = document.getElementById(
        "otpEditNameInput"
    );

    const costInput = document.getElementById(
        "otpEditCostInput"
    );


    // Populate purchase information

    document.getElementById(
        "otpEditPurchaseDate"
    ).textContent = formatOTPPurchaseDate(
        purchase.date
    );

    nameInput.value = purchase.name;

    costInput.value =
        (purchase.price / 100).toFixed(2);


    // Reset validation state

    nameInput.classList.remove(
        "otpInputInvalid"
    );

    costInput.classList.remove(
        "otpInputInvalid"
    );

    document.getElementById(
        "otpEditValidationMessage"
    ).textContent = "";


    // Reset success message

    const successMessage =
        document.getElementById(
            "otpEditSuccessMessage"
        );

    successMessage.textContent = "";

    successMessage.hidden = true;


    // Disable saving until changes are made

    document.getElementById(
        "saveOTPEditButton"
    ).disabled = true;


    // Open editing screen

    showScreen("otpEditScreen");

}

function closeOTPEditScreen() {

    const returnScreen =
        otpEditReturnScreen || "calendarScreen";

    selectedOTPPurchaseId = null;

    otpEditReturnScreen = null;

    showScreen(returnScreen);

}

function createOTPEditButton(purchase) {

    const button =
        document.createElement("button");

    button.type = "button";

    button.className = "otpEditPurchaseButton";

    button.textContent = "✎";

    button.title = "Edit Purchase";

    button.setAttribute(
        "aria-label",
        "Edit purchase: " + purchase.name
    );

    button.addEventListener("click", event => {

        event.stopPropagation();

        openOTPEditScreen(purchase.id);

    });

    return button;

}

/* ========================================
   ONE TIME PURCHASE - EDIT VALIDATION
======================================== */

function validateOTPEditInput() {

    const purchase = getSelectedOTPPurchase();

    const nameInput = document.getElementById(
        "otpEditNameInput"
    );

    const costInput = document.getElementById(
        "otpEditCostInput"
    );

    const validationMessage =
        document.getElementById(
            "otpEditValidationMessage"
        );

    const successMessage =
        document.getElementById(
            "otpEditSuccessMessage"
        );

    const saveButton = document.getElementById(
        "saveOTPEditButton"
    );


    // Reset previous validation state

    nameInput.classList.remove("otpInputInvalid");

    costInput.classList.remove("otpInputInvalid");

    validationMessage.textContent = "";

    successMessage.textContent = "";

    successMessage.hidden = true;

    saveButton.disabled = true;


    // Ensure the selected purchase still exists

    if (!purchase) {

        validationMessage.textContent =
            "This purchase could not be found.";

        return false;

    }


    // Retrieve and normalize input values

    const name = nameInput.value.trim();

    const rawCost = costInput.value.trim();

    const cost = parseAllowanceInput(rawCost);

    const errors = [];


    // Validate purchase name

    if (name.length === 0 || name.length > 100) {

        nameInput.classList.add(
            "otpInputInvalid"
        );

        errors.push(
            "Enter a purchase name between "
            + "1 and 100 characters."
        );

    }


    // Validate purchase cost

    if (
        cost === null ||
        !Number.isSafeInteger(cost) ||
        cost <= 0
    ) {

        costInput.classList.add(
            "otpInputInvalid"
        );

        errors.push(
            "Please enter a valid cost "
            + "greater than $0.00."
        );

    }


    // Display validation errors

    if (errors.length > 0) {

        validationMessage.textContent =
            errors.join(" ");

        return false;

    }


    // Check whether anything has changed

    const hasChanges =
        name !== purchase.name ||
        cost !== purchase.price;


    if (!hasChanges) {

        return false;

    }


    // Valid changes detected

    saveButton.disabled = false;

    return true;

}

/* ========================================
   ONE TIME PURCHASE - SAVE CHANGES
======================================== */

function saveOTPPurchaseChanges() {

    // Validate again before saving

    if (!validateOTPEditInput()) {
        return;
    }


    const purchase = getSelectedOTPPurchase();

    if (!purchase) {
        return;
    }


    const nameInput = document.getElementById(
        "otpEditNameInput"
    );

    const costInput = document.getElementById(
        "otpEditCostInput"
    );

    const validationMessage =
        document.getElementById(
            "otpEditValidationMessage"
        );

    const successMessage =
        document.getElementById(
            "otpEditSuccessMessage"
        );


    // Retrieve validated changes

    const newName = nameInput.value.trim();

    const newPrice = parseAllowanceInput(
        costInput.value.trim()
    );


    // Preserve original values

    const originalName = purchase.name;

    const originalPrice = purchase.price;


    // Update the existing purchase

    purchase.name = newName;

    purchase.price = newPrice;


    // Save changes to permanent storage

    try {

        saveOTPPurchases();

    } catch (error) {

        // Restore original values if saving fails

        purchase.name = originalName;

        purchase.price = originalPrice;

        validateOTPEditInput();

        validationMessage.textContent =
            "Unable to save purchase changes. "
            + "Please try again.";

        console.error(
            "OTP purchase update failed:",
            error
        );

        return;

    }


    // Normalize displayed input values

    nameInput.value = purchase.name;

    costInput.value =
        (purchase.price / 100).toFixed(2);


    // Reset validation and disable Save Changes

    validateOTPEditInput();

    // Refresh all affected financial displays

refreshOTPDisplays();


    // Display success confirmation

    successMessage.textContent =
        "Purchase updated successfully!";

    successMessage.hidden = false;

}

/* ========================================
   ONE TIME PURCHASE - DELETE CONFIRMATION
======================================== */

function openOTPDeleteScreen() {

    const purchase = getSelectedOTPPurchase();

    if (!purchase) {

        return;

    }


    // Populate saved purchase information

    document.getElementById(
        "otpDeletePurchaseName"
    ).textContent = purchase.name;

    document.getElementById(
        "otpDeletePurchaseCost"
    ).textContent = formatCurrency(
        purchase.price
    );

    document.getElementById(
        "otpDeletePurchaseDate"
    ).textContent = formatOTPPurchaseDate(
        purchase.date
    );


    // Reset confirmation state

    document.getElementById(
        "confirmOTPDeleteButton"
    ).disabled = false;

    document.getElementById(
        "otpDeleteValidationMessage"
    ).textContent = "";


    // Open confirmation screen

    showScreen("otpDeleteScreen");

}


function cancelOTPDelete() {

    if (isDeletingOTPPurchase) {
        return;
    }

    if (!getSelectedOTPPurchase()) {

        closeOTPEditScreen();

        return;

    }

    showScreen("otpEditScreen");

}

/* ========================================
   ONE TIME PURCHASE - PERMANENT DELETION
======================================== */

function deleteSelectedOTPPurchase() {

    if (isDeletingOTPPurchase) {
        return;
    }

    if (
        !document.getElementById(
            "otpDeleteScreen"
        ).classList.contains("active")
    ) {
        return;
    }


    const purchase = getSelectedOTPPurchase();

    if (!purchase) {

        closeOTPEditScreen();

        return;

    }


    const confirmButton = document.getElementById(
        "confirmOTPDeleteButton"
    );

    const validationMessage =
        document.getElementById(
            "otpDeleteValidationMessage"
        );


    // Prevent duplicate deletion requests

    isDeletingOTPPurchase = true;

    confirmButton.disabled = true;

    validationMessage.textContent = "";


    // Preserve original purchase records

    const originalPurchases = otpPurchases;


    try {

        // Remove only the selected purchase

        otpPurchases = otpPurchases.filter(
            item => item.id !== purchase.id
        );


        // Save updated purchase records

        try {

            saveOTPPurchases();

        } catch (error) {

            // Restore original records if saving fails

            otpPurchases = originalPurchases;

            validationMessage.textContent =
                "Unable to delete this purchase. "
                + "Please try again.";

            console.error(
                "OTP purchase deletion failed:",
                error
            );

            return;

        }

        // Refresh all affected financial displays

refreshOTPDisplays();


        // Return to the original calendar view

        closeOTPEditScreen();

    } finally {

        isDeletingOTPPurchase = false;

        confirmButton.disabled = false;

    }

}

/* ========================================
   CALENDAR MONTHLY SUMMARY - OTP DATA
======================================== */

function getCalendarMonthlyOTPData(
    monthKey = getLocalMonthKey()
) {

    const currentMonth = getLocalMonthKey();

    // Future months do not contain monthly records

if (monthKey > currentMonth) {

    return {

        month: monthKey,

        allowance: null,

        totalSpent: 0,

        remaining: null,

        percentage: null,

        purchaseCount: 0,

        purchases: [],

        hasConfiguredAllowance: false,

        hasPurchases: false,

        hasRecords: false,

        isCurrentMonth: false,

        isHistoricalMonth: false,

        isFutureMonth: true

    };

}


    // Retrieve monthly allowance

    const allowance =
        getOTPMonthlyAllowance(monthKey);


    // Retrieve monthly purchases

    const purchases =
        getOTPMonthlyPurchases(monthKey);


    // Sort purchases newest first

    const sortedPurchases = [...purchases]
        .reverse()
        .sort((a, b) =>
            b.date.localeCompare(a.date)
        );


    // Retrieve financial calculations

    const totalSpent =
        getOTPMonthlySpending(monthKey);

    const remaining =
        getOTPRemainingAllowance(monthKey);

    const percentage =
        getOTPMonthlyPercentage(monthKey);


    // Determine record availability

    const hasConfiguredAllowance =
        allowance !== null;

    const hasPurchases =
        purchases.length > 0;

    const hasRecords =
        hasConfiguredAllowance || hasPurchases;


    // Return monthly summary data

    return {

        month: monthKey,

        allowance: allowance,

        totalSpent: totalSpent,

        remaining: remaining,

        percentage: percentage,

        purchaseCount: purchases.length,

        purchases: sortedPurchases,

        hasConfiguredAllowance:
            hasConfiguredAllowance,

        hasPurchases: hasPurchases,

        hasRecords: hasRecords,

        isCurrentMonth:
            monthKey === currentMonth,

        isHistoricalMonth:
            monthKey < currentMonth,

        isFutureMonth:
            monthKey > currentMonth

    };

}

/* ========================================
   CALENDAR MONTHLY SUMMARY - OTP SECTION
======================================== */

function renderCalendarMonthlyOTP(parent, monthKey) {

    const data = getCalendarMonthlyOTPData(monthKey);


    // Create main OTP section

    const section = document.createElement("div");

    section.className = "calendarMonthlyOTPSection";

    parent.appendChild(section);


    // Create expandable section header

    const header = document.createElement("button");

    header.type = "button";

    header.className = "calendarMonthlyOTPHeader";

    header.setAttribute(
        "aria-expanded",
        String(calendarMonthlyOTPExpanded)
    );

    header.setAttribute(
        "aria-controls",
        "calendarMonthlyOTPContent"
    );

    section.appendChild(header);


    // Header title and spending amount

    const heading = document.createElement("div");

    heading.className = "calendarMonthlyOTPHeading";

    header.appendChild(heading);

    addCalendarDetailElement(
        heading,
        "div",
        "calendarMonthlyOTPTitle",
        "One Time Purchases"
    );

    addCalendarDetailElement(
        heading,
        "div",
        "calendarMonthlyOTPAmount",
        formatCurrency(data.totalSpent)
    );


    // Expansion arrow

    const arrow = addCalendarDetailElement(
        header,
        "span",
        "calendarMonthlyOTPArrow",
        calendarMonthlyOTPExpanded ? "▲" : "▼"
    );


    // Expandable content

    const content = document.createElement("div");

    content.id = "calendarMonthlyOTPContent";

    content.className = "calendarMonthlyOTPContent";

    content.hidden = !calendarMonthlyOTPExpanded;

    section.appendChild(content);


    // Expand or collapse the section

    header.addEventListener("click", () => {

        calendarMonthlyOTPExpanded =
            !calendarMonthlyOTPExpanded;

        content.hidden =
            !calendarMonthlyOTPExpanded;

        header.setAttribute(
            "aria-expanded",
            String(calendarMonthlyOTPExpanded)
        );

        arrow.textContent =
            calendarMonthlyOTPExpanded ? "▲" : "▼";

    });


    // Monthly allowance

    content.appendChild(
        createCalendarMonthlyOTPValueRow(
            "Monthly allowance",
            data.allowance === null
                ? "Not set"
                : formatCurrency(data.allowance)
        )
    );


   // Total spending

content.appendChild(
    createCalendarMonthlyOTPValueRow(
        "Total spent",
        formatCurrency(data.totalSpent),
        "calendarMonthlyOTPRed"
    )
);


    // Remaining allowance

content.appendChild(
    createCalendarMonthlyOTPValueRow(
        "Remaining allowance",
        data.remaining === null
            ? "N/A"
            : formatCurrency(data.remaining),
        getCalendarMonthlyOTPRemainingClass(
            data.remaining
        )
    )
);

// Monthly allowance progress bar

const progressBar =
    createCalendarMonthlyOTPProgressBar(data);

if (progressBar) {

    content.appendChild(progressBar);

}


// Percentage of allowance used

content.appendChild(
    createCalendarMonthlyOTPValueRow(
        "Allowance used",
        data.percentage === null
            ? "N/A"
            : data.percentage.toFixed(1) + "%",
        getCalendarMonthlyOTPPercentageClass(
            data.percentage
        )
    )
);


    // Purchase count

    content.appendChild(
        createCalendarMonthlyOTPValueRow(
            "Purchase count",
            String(data.purchaseCount)
        )
    );


    // Unconfigured allowance and empty history

if (!data.hasRecords) {

    addCalendarDetailElement(
        content,
        "div",
        "calendarMonthlyOTPEmpty",
        "No OTP allowance or purchases " +
        "recorded for this month."
    );

}


// Expandable purchase records

renderCalendarMonthlyOTPRecords(
    content,
    data
);

}

function createCalendarMonthlyOTPValueRow(
    label,
    value,
    valueClass = ""
) {

    const row = document.createElement("div");

    row.className = "calendarMonthlyOTPValueRow";


    addCalendarDetailElement(
        row,
        "span",
        "calendarMonthlyOTPValueLabel",
        label
    );


    addCalendarDetailElement(
        row,
        "span",
        "calendarMonthlyOTPValueAmount " + valueClass,
        value
    );


    return row;

}

/* ========================================
   MONTHLY OTP - FINANCIAL STYLING
======================================== */

function getCalendarMonthlyOTPRemainingClass(
    remaining
) {

    if (remaining === null) {
        return "calendarMonthlyOTPMuted";
    }

    if (remaining > 0) {
        return "calendarMonthlyOTPGreen";
    }

    if (remaining === 0) {
        return "calendarMonthlyOTPYellow";
    }

    return "calendarMonthlyOTPRed";

}


function getCalendarMonthlyOTPPercentageClass(
    percentage
) {

    if (percentage === null) {
        return "calendarMonthlyOTPMuted";
    }

    if (percentage >= 75) {
        return "calendarMonthlyOTPRed";
    }

    if (percentage >= 50) {
        return "calendarMonthlyOTPYellow";
    }

    return "calendarMonthlyOTPGreen";

}


function createCalendarMonthlyOTPProgressBar(data) {

    // No progress bar for unconfigured allowances

    if (!data.hasConfiguredAllowance) {
        return null;
    }


    // Handle zero-dollar allowances

    const percentage = data.allowance === 0
        ? (data.totalSpent > 0 ? 100 : 0)
        : data.percentage;


    // Prevent progress bar overflow

    const width = Math.min(
        100,
        Math.max(0, percentage)
    );


    // Create progress track

    const track = document.createElement("div");

    track.className =
        "calendarMonthlyOTPProgressTrack";


    // Create progress fill

    const fill = document.createElement("div");

    fill.className =
        "calendarMonthlyOTPProgressFill " +
        getCalendarMonthlyOTPPercentageClass(
            percentage
        );

    fill.style.width = width + "%";

    track.appendChild(fill);


    // Accessibility information

    track.setAttribute("role", "progressbar");

    track.setAttribute(
        "aria-label",
        "Monthly OTP allowance used"
    );

    track.setAttribute("aria-valuemin", "0");

    track.setAttribute("aria-valuemax", "100");

    track.setAttribute(
        "aria-valuenow",
        String(width)
    );

    track.setAttribute(
        "aria-valuetext",
        data.allowance === 0
            ? (
                data.totalSpent > 0
                    ? "Spending exceeds zero-dollar allowance"
                    : "Zero-dollar allowance, no spending"
            )
            : data.percentage.toFixed(1) +
                "% of allowance used"
    );


    return track;

}

/* ========================================
   MONTHLY OTP - PURCHASE RECORD CARDS
======================================== */

function createCalendarMonthlyOTPPurchaseCard(
    purchase
) {

    const card = document.createElement("div");

    card.className =
        "calendarMonthlyOTPPurchaseCard";

    card.dataset.purchaseId = purchase.id;


    // Purchase header

    const header = document.createElement("div");

    header.className =
        "calendarMonthlyOTPPurchaseHeader";

    card.appendChild(header);


    // Purchase date

    addCalendarDetailElement(
        header,
        "span",
        "calendarMonthlyOTPPurchaseDate",
        formatOTPPurchaseDate(purchase.date)
    );


    // Existing purchase editing button

    header.appendChild(
        createOTPEditButton(purchase)
    );


    // Purchase name

    addCalendarDetailElement(
        card,
        "div",
        "calendarMonthlyOTPPurchaseName",
        purchase.name
    );


    // Purchase cost

    addCalendarDetailElement(
        card,
        "div",
        "calendarMonthlyOTPPurchasePrice",
        formatCurrency(purchase.price)
    );


    return card;

}

/* ========================================
   MONTHLY OTP - PURCHASE RECORDS DROPDOWN
======================================== */

function renderCalendarMonthlyOTPRecords(
    parent,
    data
) {

    // Main records section

    const section = document.createElement("div");

    section.className =
        "calendarMonthlyOTPRecords";

    parent.appendChild(section);


    // Expandable records header

    const header = document.createElement("button");

    header.type = "button";

    header.className =
        "calendarMonthlyOTPRecordsHeader";

    header.setAttribute(
        "aria-expanded",
        String(calendarMonthlyOTPRecordsExpanded)
    );

    header.setAttribute(
        "aria-controls",
        "calendarMonthlyOTPRecordsContent"
    );

    section.appendChild(header);


    // Records title and count

    addCalendarDetailElement(
        header,
        "span",
        "calendarMonthlyOTPRecordsTitle",
        "Purchase Records (" +
            data.purchaseCount + ")"
    );


    // Expansion arrow

    const arrow = addCalendarDetailElement(
        header,
        "span",
        "calendarMonthlyOTPRecordsArrow",
        calendarMonthlyOTPRecordsExpanded
            ? "▲"
            : "▼"
    );


    // Expandable records container

    const content = document.createElement("div");

    content.id =
        "calendarMonthlyOTPRecordsContent";

    content.className =
        "calendarMonthlyOTPRecordsContent";

    content.hidden =
        !calendarMonthlyOTPRecordsExpanded;

    section.appendChild(content);


    // Expand or collapse records

    header.addEventListener("click", () => {

        calendarMonthlyOTPRecordsExpanded =
            !calendarMonthlyOTPRecordsExpanded;

        content.hidden =
            !calendarMonthlyOTPRecordsExpanded;

        header.setAttribute(
            "aria-expanded",
            String(
                calendarMonthlyOTPRecordsExpanded
            )
        );

        arrow.textContent =
            calendarMonthlyOTPRecordsExpanded
                ? "▲"
                : "▼";

    });


    // Handle empty purchase records

    if (!data.hasPurchases) {

        addCalendarDetailElement(
            content,
            "div",
            "calendarMonthlyOTPEmpty",
            "No purchases recorded this month."
        );

        return;

    }


    // Render individual purchase cards

    data.purchases.forEach(purchase => {

        content.appendChild(
            createCalendarMonthlyOTPPurchaseCard(
                purchase
            )
        );

    });

}

/* ========================================
   CALENDAR - COMBINED MONTHLY ACCOUNTING
======================================== */

function getCalendarCombinedMonthlyData(
    monthKey = getLocalMonthKey()
) {

    // Retrieve individual expense summaries

    const daily =
        getCalendarMonthlySummaryData(monthKey);

    const ssb =
        getCalendarMonthlySSBData(monthKey);

    const otp =
        getCalendarMonthlyOTPData(monthKey);


    // Calculate combined monthly budget

    const totalMonthlyBudget =
        daily.totalAllowance +
        ssb.total +
        (otp.allowance ?? 0);


    // Calculate combined accounted spending

    const totalAccountedSpending =
        daily.totalSpent +
        ssb.total +
        otp.totalSpent;


    // Determine whether allowances are missing

    const hasMissingAllowances =
        daily.hasMissingAllowances ||
        (
            otp.hasRecords &&
            !otp.hasConfiguredAllowance
        );


    // Determine whether monthly records exist

    const hasRecords =
        daily.categories.length > 0 ||
        ssb.hasRecords ||
        otp.hasRecords;


    return {

        month: monthKey,

        daily: daily,

        ssb: ssb,

        otp: otp,

        totalMonthlyBudget:
            totalMonthlyBudget,

        totalAccountedSpending:
            totalAccountedSpending,

        hasMissingAllowances:
            hasMissingAllowances,

        hasRecords: hasRecords

    };

}

/* ========================================
   CALENDAR - COMBINED MONTHLY OVERVIEW
======================================== */

function renderCalendarCombinedMonthlyOverview(
    parent,
    data
) {

    if (!data.hasRecords) return;


    // Main overview panel

    const section = document.createElement("div");

    section.className =
        "calendarCombinedMonthlyOverview";

    parent.appendChild(section);


    // Combined monthly budget

    addCalendarDetailElement(
        section,
        "div",
        "calendarCombinedMonthlyLabel",
        data.hasMissingAllowances
            ? "Total Known Monthly Budget & Expenses"
            : "Total Monthly Budget & Expenses"
    );

    addCalendarDetailElement(
        section,
        "div",
        "calendarCombinedMonthlyBudget",
        formatCurrency(data.totalMonthlyBudget)
    );


    // Divider

    const divider = document.createElement("div");

    divider.className =
        "calendarCombinedMonthlyDivider";

    section.appendChild(divider);


    // Combined accounted spending

    addCalendarDetailElement(
        section,
        "div",
        "calendarCombinedMonthlyLabel",
        "Total Accounted Spending"
    );

    addCalendarDetailElement(
        section,
        "div",
        "calendarCombinedMonthlySpending",
        formatCurrency(data.totalAccountedSpending)
    );


    // Accounting explanation

    addCalendarDetailElement(
        section,
        "div",
        "calendarCombinedMonthlyDescription",
        "Recorded purchases and accounted " +
        "monthly expenses."
    );


    // Missing allowance warning

    if (data.hasMissingAllowances) {

        addCalendarDetailElement(
            section,
            "div",
            "calendarCombinedMonthlyWarning",
            "Some allowances are not configured. " +
            "Budget totals may be incomplete."
        );

    }

}

/* ========================================
   OTP - YEARLY PURCHASE ACCOUNTING
======================================== */

function getOTPYearlyPurchases(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);

    const currentDate =
        getLocalDateKey();


    return otpPurchases.filter(

        purchase =>

            purchase.date.slice(0, 4) === yearKey &&

            purchase.date <= currentDate

    );

}


function getOTPYearlySpending(
    yearKey = getLocalYearKey()
) {

    return getOTPYearlyPurchases(yearKey)
        .reduce(
            (total, purchase) =>
                total + purchase.price,
            0
        );

}

/* ========================================
   OTP - ANNUAL MONTHLY BREAKDOWN
======================================== */

function getOTPYearlyMonthlyBreakdown(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);

    const currentMonth = getLocalMonthKey();

    const currentYear =
    String(getLocalYearKey());

const isFutureYear =
    yearKey > currentYear;

    const regularAllowance =
        getOTPRegularAllowance();

    const months = [];


    for (let month = 1; month <= 12; month++) {

        const monthKey =
            yearKey + "-" +
            String(month).padStart(2, "0");


        const isFutureMonth =
            monthKey > currentMonth;

        const isCurrentMonth =
            monthKey === currentMonth;

        const isHistoricalMonth =
            monthKey < currentMonth;


        // Determine monthly allowance

        const allowance = isFutureYear
    ? null
    : isFutureMonth
        ? regularAllowance
        : getOTPMonthlyAllowance(monthKey);


        // Future spending is never projected

        const monthlyPurchases = isFutureMonth
    ? []
    : getOTPMonthlyPurchases(monthKey)
        .filter(
            purchase =>
                purchase.date <= getLocalDateKey()
        );


const totalSpent = monthlyPurchases.reduce(

    (total, purchase) =>
        total + purchase.price,

    0

);


const purchaseCount =
    monthlyPurchases.length;


        const hasConfiguredAllowance =
            allowance !== null;


        const hasPurchases =
            purchaseCount > 0;


        const hasRecords =
            !isFutureMonth &&
            (
                hasConfiguredAllowance ||
                hasPurchases
            );


        const isProjected =
            isFutureMonth &&
            hasConfiguredAllowance;


        // Remaining monthly allowance

        const remaining =
            isFutureMonth ||
            allowance === null
                ? null
                : allowance - totalSpent;


        // Monthly allowance percentage

        const percentage =
            isFutureMonth ||
            allowance === null ||
            allowance === 0
                ? null
                : totalSpent / allowance * 100;


        months.push({

            month: monthKey,

            monthNumber: month,

            allowance: allowance,

            totalSpent: totalSpent,

            remaining: remaining,

            percentage: percentage,

            purchaseCount: purchaseCount,

            hasConfiguredAllowance:
                hasConfiguredAllowance,

            hasPurchases: hasPurchases,

            hasRecords: hasRecords,

            isProjected: isProjected,

            isCurrentMonth: isCurrentMonth,

            isHistoricalMonth: isHistoricalMonth,

            isFutureMonth: isFutureMonth

        });

    }


    return months;

}

/* ========================================
   CALENDAR - YEARLY OTP ACCOUNTING
======================================== */

function getCalendarYearlyOTPData(
    yearKey = getLocalYearKey()
) {

    yearKey = String(yearKey);

    const currentYear =
        String(getLocalYearKey());

    const currentMonth =
        getLocalMonthKey();


    const isCurrentYear =
        yearKey === currentYear;

    const isHistoricalYear =
        yearKey < currentYear;

    const isFutureYear =
        yearKey > currentYear;


    // Retrieve monthly breakdown

    const months =
        getOTPYearlyMonthlyBreakdown(yearKey);


    // Retrieve actual annual purchases

    const purchases =
        getOTPYearlyPurchases(yearKey)
            .filter(
                purchase =>
                    purchase.date.slice(0, 7)
                        <= currentMonth
            );


    // Sort purchases newest first

    const sortedPurchases =
        [...purchases]
            .reverse()
            .sort(
                (a, b) =>
                    b.date.localeCompare(a.date)
            );


    // Recorded monthly allowances

    const recordedAllowance =
        months.reduce(
            (total, month) =>
                total + (
                    !month.isFutureMonth
                        ? month.allowance ?? 0
                        : 0
                ),
            0
        );


    // Projected future allowances

    const projectedAllowance =
        isFutureYear
            ? 0
            : months.reduce(
                (total, month) =>
                    total + (
                        month.isProjected
                            ? month.allowance ?? 0
                            : 0
                    ),
                0
            );


    // Total annual allowance

    const totalAllowance =
        recordedAllowance +
        projectedAllowance;


    // Actual annual spending

    const totalSpent =
        purchases.reduce(
            (total, purchase) =>
                total + purchase.price,
            0
        );


    // Count recorded allowance months

    const recordedMonthCount =
        months.filter(
            month =>
                !month.isFutureMonth &&
                month.hasConfiguredAllowance
        ).length;


    // Count projected allowance months

    const projectedMonthCount =
        isFutureYear
            ? 0
            : months.filter(
                month => month.isProjected
            ).length;


    // Determine allowance configuration

    const hasConfiguredAllowance =
        recordedMonthCount > 0 ||
        projectedMonthCount > 0;


    // Detect missing allowances

    const hasMissingAllowances =
        months.some(
            month =>
                !month.isFutureMonth &&
                month.hasPurchases &&
                !month.hasConfiguredAllowance
        );


    // Calculate annual remaining

    const remaining =
        hasConfiguredAllowance
            ? totalAllowance - totalSpent
            : null;


    // Calculate annual percentage

    const percentage =
        !hasConfiguredAllowance ||
        totalAllowance === 0
            ? null
            : totalSpent / totalAllowance * 100;


    // Determine record availability

    const hasPurchases =
        purchases.length > 0;


    const hasRecordedData =
        months.some(
            month => month.hasRecords
        );


    const hasRecords =
        !isFutureYear &&
        (
            hasRecordedData ||
            projectedMonthCount > 0
        );


    return {

        year: yearKey,

        months: months,

        recordedAllowance:
            recordedAllowance,

        projectedAllowance:
            projectedAllowance,

        totalAllowance:
            totalAllowance,

        totalSpent: totalSpent,

        remaining: remaining,

        percentage: percentage,

        recordedMonthCount:
            recordedMonthCount,

        projectedMonthCount:
            projectedMonthCount,

        purchaseCount:
            purchases.length,

        purchases:
            sortedPurchases,

        hasConfiguredAllowance:
            hasConfiguredAllowance,

        hasMissingAllowances:
            hasMissingAllowances,

        hasPurchases:
            hasPurchases,

        hasRecordedData:
            hasRecordedData,

        hasRecords:
            hasRecords,

        isCurrentYear:
            isCurrentYear,

        isHistoricalYear:
            isHistoricalYear,

        isFutureYear:
            isFutureYear

    };

}

/* ========================================
   CALENDAR - YEARLY OTP SECTION
======================================== */

function renderCalendarYearlyOTP(
    parent,
    data
) {

    // Create main section

    const section =
        document.createElement("div");

    section.className =
        "calendarYearlyOTPSection";

    parent.appendChild(section);


    // Expandable header

    const header =
        document.createElement("button");

    header.type = "button";

    header.className =
        "calendarYearlyOTPHeader";

    header.setAttribute(
        "aria-expanded",
        String(calendarYearlyOTPExpanded)
    );

    header.setAttribute(
        "aria-controls",
        "calendarYearlyOTPContent"
    );

    section.appendChild(header);


    // Header title and spending

    const heading =
        document.createElement("div");

    heading.className =
        "calendarYearlyOTPHeading";

    header.appendChild(heading);


    addCalendarDetailElement(
        heading,
        "div",
        "calendarYearlyOTPTitle",
        "One Time Purchases"
    );


    addCalendarDetailElement(
        heading,
        "div",
        "calendarYearlyOTPAmount",
        formatCurrency(data.totalSpent)
    );


    // Expansion arrow

    const arrow =
        addCalendarDetailElement(
            header,
            "span",
            "calendarYearlyOTPArrow",
            calendarYearlyOTPExpanded
                ? "▲"
                : "▼"
        );


    // Expandable content

    const content =
        document.createElement("div");

    content.id =
        "calendarYearlyOTPContent";

    content.className =
        "calendarYearlyOTPContent";

    content.hidden =
        !calendarYearlyOTPExpanded;

    section.appendChild(content);


    // Handle expansion

    header.addEventListener("click", () => {

        calendarYearlyOTPExpanded =
            !calendarYearlyOTPExpanded;

        content.hidden =
            !calendarYearlyOTPExpanded;

        header.setAttribute(
            "aria-expanded",
            String(calendarYearlyOTPExpanded)
        );

        arrow.textContent =
            calendarYearlyOTPExpanded
                ? "▲"
                : "▼";

    });


    // Annual allowance

    content.appendChild(

        createCalendarYearlyOTPValueRow(

            data.isCurrentYear
                ? "Projected annual allowance"
                : "Annual allowance",

            data.hasConfiguredAllowance
                ? formatCurrency(
                    data.totalAllowance
                )
                : "Not set"

        )

    );


    // Recorded and projected allowances

    if (data.isCurrentYear) {

        content.appendChild(

            createCalendarYearlyOTPValueRow(
                "Recorded allowances",
                formatCurrency(
                    data.recordedAllowance
                )
            )

        );


        content.appendChild(

            createCalendarYearlyOTPValueRow(
                "Future projected allowances",
                formatCurrency(
                    data.projectedAllowance
                )
            )

        );

    }


   // Total annual spending

content.appendChild(

    createCalendarYearlyOTPValueRow(
        "Total spent",
        formatCurrency(data.totalSpent),
        "calendarYearlyOTPRed"
    )

);


    // Remaining annual allowance

content.appendChild(

    createCalendarYearlyOTPValueRow(

        data.isCurrentYear
            ? "Projected annual remaining"
            : "Annual remaining",

        data.remaining === null
            ? "N/A"
            : formatCurrency(data.remaining),

        getCalendarYearlyOTPRemainingClass(
            data.remaining
        )

    )

);

// Annual allowance progress bar

const progressBar =
    createCalendarYearlyProgressBar(

        data.totalSpent,

        data.totalAllowance,

        data.hasConfiguredAllowance

    );


if (progressBar) {

    content.appendChild(progressBar);

}


// Annual allowance usage percentage

content.appendChild(

    createCalendarYearlyOTPValueRow(

        "Annual allowance used",

        data.percentage === null
            ? "N/A"
            : data.percentage.toFixed(1) + "%",

        getCalendarYearlyOTPPercentageClass(
            data.percentage
        )

    )

);


    // Projection explanation

    if (
        data.isCurrentYear &&
        data.projectedMonthCount > 0
    ) {

        addCalendarDetailElement(
            content,
            "div",
            "calendarYearlyOTPDescription",
            "Annual remaining includes future " +
            "allowances and is not available " +
            "to spend today."
        );

    }


    // Missing allowance warning

    if (data.hasMissingAllowances) {

        addCalendarDetailElement(
            content,
            "div",
            "calendarYearlyOTPWarning",
            "Some monthly allowances are missing. " +
            "Annual totals may be incomplete."
        );

    }


    // Empty record state

    if (!data.hasRecords) {

        addCalendarDetailElement(
            content,
            "div",
            "calendarYearlyOTPEmpty",
            "No OTP allowances or purchases " +
            "recorded for this year."
        );

    }

    // Monthly breakdown

renderCalendarYearlyOTPMonths(
    content,
    data
);


// Annual purchase records

renderCalendarYearlyOTPRecords(
    content,
    data
);

}

function createCalendarYearlyOTPValueRow(
    label,
    value,
    valueClass = ""
) {

    const row =
        document.createElement("div");

    row.className =
        "calendarYearlyOTPValueRow";


    addCalendarDetailElement(
        row,
        "span",
        "calendarYearlyOTPValueLabel",
        label
    );


    addCalendarDetailElement(
        row,
        "span",
        "calendarYearlyOTPValueAmount " +
            valueClass,
        value
    );


    return row;

}

/* ========================================
   CALENDAR - YEARLY OTP COLOUR HELPERS
======================================== */

function getCalendarYearlyOTPRemainingClass(
    remaining
) {

    if (remaining === null) {

        return "calendarYearlyOTPMuted";

    }


    if (remaining > 0) {

        return "calendarYearlyOTPGreen";

    }


    if (remaining === 0) {

        return "calendarYearlyOTPYellow";

    }


    return "calendarYearlyOTPRed";

}


function getCalendarYearlyOTPPercentageClass(
    percentage
) {

    if (percentage === null) {

        return "calendarYearlyOTPMuted";

    }


    if (percentage >= 75) {

        return "calendarYearlyOTPRed";

    }


    if (percentage >= 50) {

        return "calendarYearlyOTPYellow";

    }


    return "calendarYearlyOTPGreen";

}

/* ========================================
   CALENDAR - YEARLY OTP DROPDOWN HELPER
======================================== */

function createCalendarYearlyOTPDropdown(
    parent,
    title,
    contentId,
    expanded,
    onToggle
) {

    const section =
        document.createElement("div");

    section.className =
        "calendarYearlyOTPDropdown";

    parent.appendChild(section);


    const header =
        document.createElement("button");

    header.type = "button";

    header.className =
        "calendarYearlyOTPDropdownHeader";

    header.setAttribute(
        "aria-expanded",
        String(expanded)
    );

    header.setAttribute(
        "aria-controls",
        contentId
    );

    section.appendChild(header);


    addCalendarDetailElement(
        header,
        "span",
        "calendarYearlyOTPDropdownTitle",
        title
    );


    const arrow =
        addCalendarDetailElement(
            header,
            "span",
            "calendarYearlyOTPDropdownArrow",
            expanded ? "▲" : "▼"
        );


    const content =
        document.createElement("div");

    content.id = contentId;

    content.className =
        "calendarYearlyOTPDropdownContent";

    content.hidden = !expanded;

    section.appendChild(content);


    header.addEventListener("click", () => {

        expanded = !expanded;

        content.hidden = !expanded;

        header.setAttribute(
            "aria-expanded",
            String(expanded)
        );

        arrow.textContent =
            expanded ? "▲" : "▼";

        onToggle(expanded);

    });


    return content;

}

/* ========================================
   CALENDAR - YEARLY OTP MONTH CARDS
======================================== */

function createCalendarYearlyOTPMonthCard(
    month
) {

    const card =
        document.createElement("div");

    card.className =
        "calendarYearlyOTPMonthCard";

    card.dataset.month = month.month;


    // Month header

    const header =
        document.createElement("div");

    header.className =
        "calendarYearlyOTPMonthHeader";

    card.appendChild(header);


    const monthName =
        new Date(
            2000,
            month.monthNumber - 1,
            1
        ).toLocaleDateString("en-CA", {
            month: "long"
        });


    addCalendarDetailElement(
        header,
        "span",
        "calendarYearlyOTPMonthName",
        monthName
    );


    // Determine month status

    let status = "No records";


    if (month.isFutureMonth) {

        status = month.isProjected
            ? "Projected"
            : "Not configured";

    } else if (month.isCurrentMonth) {

        status = "Current";

    } else if (month.hasRecords) {

        status = "Recorded";

    }


    addCalendarDetailElement(
        header,
        "span",
        "calendarYearlyOTPMonthStatus",
        status
    );


    // Monthly allowance

    card.appendChild(

        createCalendarYearlyOTPValueRow(

            "Allowance",

            month.allowance === null
                ? "Not set"
                : formatCurrency(
                    month.allowance
                )

        )

    );


    // Monthly spending

    card.appendChild(

        createCalendarYearlyOTPValueRow(

            "Spent",

            month.isFutureMonth ||
            !month.hasRecords
                ? "—"
                : formatCurrency(
                    month.totalSpent
                ),

            month.isFutureMonth ||
            !month.hasRecords
                ? "calendarYearlyOTPMuted"
                : "calendarYearlyOTPRed"

        )

    );


    // Future and empty months stop here

    if (
        month.isFutureMonth ||
        !month.hasRecords
    ) {

        return card;

    }


    // Remaining monthly allowance

    card.appendChild(

        createCalendarYearlyOTPValueRow(

            "Remaining",

            month.remaining === null
                ? "N/A"
                : formatCurrency(
                    month.remaining
                ),

            getCalendarYearlyOTPRemainingClass(
                month.remaining
            )

        )

    );


    // Monthly progress bar

    const progressBar =
        createCalendarYearlyProgressBar(

            month.totalSpent,

            month.allowance ?? 0,

            month.hasConfiguredAllowance

        );


    if (progressBar) {

        card.appendChild(progressBar);

    }


    return card;

}

/* ========================================
   CALENDAR - YEARLY OTP MONTHLY BREAKDOWN
======================================== */

function renderCalendarYearlyOTPMonths(
    parent,
    data
) {

    const content =
        createCalendarYearlyOTPDropdown(

            parent,

            "Monthly Breakdown",

            "calendarYearlyOTPMonthsContent",

            calendarYearlyOTPMonthsExpanded,

            expanded => {

                calendarYearlyOTPMonthsExpanded =
                    expanded;

            }

        );


    data.months.forEach(month => {

        content.appendChild(

            createCalendarYearlyOTPMonthCard(
                month
            )

        );

    });

}

/* ========================================
   CALENDAR - YEARLY OTP PURCHASE RECORDS
======================================== */

function renderCalendarYearlyOTPRecords(
    parent,
    data
) {

    const content =
        createCalendarYearlyOTPDropdown(

            parent,

            "Purchase Records (" +
                data.purchaseCount + ")",

            "calendarYearlyOTPRecordsContent",

            calendarYearlyOTPRecordsExpanded,

            expanded => {

                calendarYearlyOTPRecordsExpanded =
                    expanded;

            }

        );


    // Empty purchase state

    if (!data.hasPurchases) {

        addCalendarDetailElement(

            content,

            "div",

            "calendarYearlyOTPEmpty",

            "No purchases recorded this year."

        );

        return;

    }


    // Display purchases newest first

    data.purchases.forEach(purchase => {

        content.appendChild(

            createCalendarMonthlyOTPPurchaseCard(
                purchase
            )

        );

    });

}

function showOTPAllowanceMonthChangeWarning() {

    otpAllowanceMonthChangePending = true;

    document.getElementById(
        "otpAllowanceMonthChangeWarning"
    ).hidden = false;

}


function clearOTPAllowanceMonthChangeWarning() {

    otpAllowanceMonthChangePending = false;

    document.getElementById(
        "otpAllowanceMonthChangeWarning"
    ).hidden = true;

}

// ========================================
// EXPENSE DRAG-AND-DROP
// ========================================

function createExpenseDragHandle() {
    const handle = document.createElement("button");

    handle.type = "button";
    handle.className = "expenseDragHandle";

    handle.title = "Drag to reorder";
    handle.setAttribute(
        "aria-label",
        "Drag to reorder expense"
    );

    handle.innerHTML = `
        <svg viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="2.5"
             stroke-linecap="round"
             aria-hidden="true">
            <path d="M5 6h14"/>
            <path d="M5 12h14"/>
            <path d="M5 18h14"/>
        </svg>
    `;

    handle.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
    });

    return handle;
}

function reorderExpenseArray(items, oldIndex, newIndex) {
    if (
        !Array.isArray(items) ||
        !Number.isInteger(oldIndex) ||
        !Number.isInteger(newIndex) ||
        oldIndex < 0 ||
        newIndex < 0 ||
        oldIndex >= items.length ||
        newIndex >= items.length ||
        oldIndex === newIndex
    ) {
        return false;
    }

    const [movedItem] = items.splice(oldIndex, 1);

    items.splice(newIndex, 0, movedItem);

    return true;
}

function initializeExpenseReordering(list, onReorder) {
    if (!list || typeof Sortable === "undefined") {
        return;
    }

    const existingSortable = Sortable.get(list);

    if (existingSortable) {
        existingSortable.destroy();
    }

    return Sortable.create(list, {
        animation: 150,

        handle: ".expenseDragHandle",
        draggable: ".reorderableExpenseRow",

        ghostClass: "expenseDragGhost",
        chosenClass: "expenseDragChosen",
        dragClass: "expenseDragActive",

        forceFallback: true,
        fallbackOnBody: true,
        fallbackTolerance: 5,

        delay: 120,
        delayOnTouchOnly: true,
        touchStartThreshold: 5,

        scroll: true,
        forceAutoScrollFallback: true,
        scrollSensitivity: 60,
        scrollSpeed: 12,

        onEnd: function(event) {
            const oldIndex = event.oldDraggableIndex;
            const newIndex = event.newDraggableIndex;

            if (
                Number.isInteger(oldIndex) &&
                Number.isInteger(newIndex) &&
                oldIndex !== newIndex
            ) {
                onReorder(oldIndex, newIndex);
            }
        }
    });
}

/* ========================================
   ANIMATED SNOW BACKGROUND
======================================== */

function initializeSnowfall() {

    const snowBackground =
        document.getElementById("snowBackground");

    if (!snowBackground) return;

    snowBackground.replaceChildren();

    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) return;

    const snowflakeCount = 40;

    for (let i = 0; i < snowflakeCount; i++) {

        const snowflake = document.createElement("div");

        snowflake.className = "snowflake";

        const size = 1 + Math.random() * 3;
        const opacity = 0.15 + Math.random() * 0.45;
        const duration = 15 + Math.random() * 20;
        const delay = -(Math.random() * duration);
        const drift = -30 + Math.random() * 60;

        snowflake.style.left =
            `${Math.random() * 100}%`;

        snowflake.style.setProperty(
            "--size", `${size}px`
        );

        snowflake.style.setProperty(
            "--opacity", opacity
        );

        snowflake.style.setProperty(
            "--duration", `${duration}s`
        );

        snowflake.style.setProperty(
            "--delay", `${delay}s`
        );

        snowflake.style.setProperty(
            "--drift", `${drift}px`
        );

        snowBackground.appendChild(snowflake);
    }
}

/* ========================================
   NEW YEAR'S EVE FIREWORKS
======================================== */

const FIREWORKS_SETTINGS = {
    minInterval: 2000,
    maxInterval: 4000,
    particleCount: 55,
    opacity: 0.65,
    maxParticles: 500
};

let fireworksAnimationId = null;
let fireworksLastFrame = 0;
let fireworksNextLaunch = 0;

let fireworkRockets = [];
let fireworkParticles = [];


/* Date Eligibility */

function isNewYearsEve() {

    const date = new Date();

    return date.getMonth() === 11 &&
           date.getDate() === 31;
}


/* Resize Canvas */

function resizeFireworksCanvas() {

    const canvas =
        document.getElementById("fireworksBackground");

    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}


/* Launch Firework */

function launchFirework(canvas) {

    const x =
        canvas.width * (0.1 + Math.random() * 0.8);

    fireworkRockets.push({
        x: x,
        y: canvas.height + 10,

        targetY:
            canvas.height *
            (0.12 + Math.random() * 0.5),

        speed: 180 + Math.random() * 100,
        hue: Math.random() * 360
    });
}


/* Firework Explosion */

function explodeFirework(rocket) {

    for (
        let i = 0;
        i < FIREWORKS_SETTINGS.particleCount;
        i++
    ) {

        if (
            fireworkParticles.length >=
            FIREWORKS_SETTINGS.maxParticles
        ) break;

        const angle =
            Math.random() * Math.PI * 2;

        const speed =
            25 + Math.random() * 100;

        fireworkParticles.push({
            x: rocket.x,
            y: rocket.y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            hue: rocket.hue,
            size: 1 + Math.random() * 1.5,

            life: 1,
            decay: 0.35 + Math.random() * 0.25
        });
    }
}


/* Animation Loop */

function animateFireworks(timestamp) {

    const canvas =
        document.getElementById("fireworksBackground");

    const ctx = canvas.getContext("2d");

    const delta = Math.min(
        (timestamp - fireworksLastFrame) / 1000,
        0.05
    );

    fireworksLastFrame = timestamp;

    ctx.clearRect(
        0, 0, canvas.width, canvas.height
    );


    /* Launch New Rockets */

    if (timestamp >= fireworksNextLaunch) {

        launchFirework(canvas);

        fireworksNextLaunch =
            timestamp +
            FIREWORKS_SETTINGS.minInterval +
            Math.random() *
            (
                FIREWORKS_SETTINGS.maxInterval -
                FIREWORKS_SETTINGS.minInterval
            );
    }


    /* Update Rockets */

    for (
        let i = fireworkRockets.length - 1;
        i >= 0;
        i--
    ) {

        const rocket = fireworkRockets[i];

        rocket.y -= rocket.speed * delta;

        ctx.strokeStyle =
            `hsla(${rocket.hue}, 90%, 75%,
            ${FIREWORKS_SETTINGS.opacity})`;

        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(rocket.x, rocket.y);
        ctx.lineTo(rocket.x, rocket.y + 15);
        ctx.stroke();

        if (rocket.y <= rocket.targetY) {

            explodeFirework(rocket);

            fireworkRockets.splice(i, 1);
        }
    }


    /* Update Explosion Particles */

    for (
        let i = fireworkParticles.length - 1;
        i >= 0;
        i--
    ) {

        const particle = fireworkParticles[i];

        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;

        particle.vy += 30 * delta;

        particle.life -= particle.decay * delta;

        if (particle.life <= 0) {

            fireworkParticles.splice(i, 1);
            continue;
        }

        ctx.fillStyle =
            `hsla(${particle.hue}, 90%, 70%,
            ${particle.life *
              FIREWORKS_SETTINGS.opacity})`;

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    fireworksAnimationId =
        requestAnimationFrame(animateFireworks);
}


/* Start Fireworks */

function startFireworks() {

    if (fireworksAnimationId !== null) return;

    const canvas =
        document.getElementById("fireworksBackground");

    if (!canvas) return;

    canvas.classList.add("fireworksActive");

    resizeFireworksCanvas();

    fireworksLastFrame = performance.now();
    fireworksNextLaunch = performance.now();

    fireworksAnimationId =
        requestAnimationFrame(animateFireworks);
}


/* Stop Fireworks */

function stopFireworks() {

    if (fireworksAnimationId !== null) {

        cancelAnimationFrame(fireworksAnimationId);

        fireworksAnimationId = null;
    }

    fireworkRockets = [];
    fireworkParticles = [];

    const canvas =
        document.getElementById("fireworksBackground");

    if (!canvas) return;

    canvas.getContext("2d").clearRect(
        0, 0, canvas.width, canvas.height
    );

    canvas.classList.remove("fireworksActive");
}


/* Seasonal Fireworks Controller */

function updateSeasonalFireworks() {

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        appPreferences.seasonalEffects &&
        isNewYearsEve() &&
        !document.hidden &&
        !reducedMotion
    ) {

        startFireworks();

    } else {

        stopFireworks();

    }
}


/* Initialization */

window.addEventListener(
    "resize",
    resizeFireworksCanvas
);

document.addEventListener(
    "visibilitychange",
    updateSeasonalFireworks
);

window.addEventListener(
    "pageshow",
    updateSeasonalFireworks
);

window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).addEventListener(
    "change",
    updateSeasonalFireworks
);

/* ========================================
   GLOBAL MENU
======================================== */

function openGlobalMenu() {

    const panel =
        document.getElementById("globalMenuPanel");

    const overlay =
        document.getElementById("globalMenuOverlay");

    const button =
        document.getElementById("globalMenuButton");

    panel.inert = false;

    panel.classList.add("menuOpen");
    overlay.classList.add("menuOpen");

    document.body.classList.add("globalMenuOpen");

    button.setAttribute("aria-expanded", "true");

    document.getElementById(
        "closeGlobalMenuButton"
    ).focus({ preventScroll: true });
}


function closeGlobalMenu() {

    const panel =
        document.getElementById("globalMenuPanel");

    const overlay =
        document.getElementById("globalMenuOverlay");

    const button =
        document.getElementById("globalMenuButton");

    button.focus({ preventScroll: true });

    panel.inert = true;

    panel.classList.remove("menuOpen");
    overlay.classList.remove("menuOpen");

    document.body.classList.remove("globalMenuOpen");

    button.setAttribute("aria-expanded", "false");
}

function openHomeFromMenu() {

    closeGlobalMenu();

    previousCalendarScreen = null;

    selectedHistoricalDailyPurchase = null;

    showScreen("homeScreen");

    updateGlobalCalendarButton();

}


function openCalendarFromMenu() {

    closeGlobalMenu();

    const calendarScreen =
        document.getElementById("calendarScreen");

    if (!calendarScreen.classList.contains("active")) {
        toggleGlobalCalendar();
    }
}


/* Menu Keyboard Controls */

document.addEventListener("keydown", function(event) {

    const panel =
        document.getElementById("globalMenuPanel");

    if (!panel.classList.contains("menuOpen")) {
        return;
    }

    if (event.key === "Escape") {
        event.preventDefault();
        closeGlobalMenu();
    }

    if (event.key === "Tab") {

        const buttons = panel.querySelectorAll(
            "button:not(:disabled)"
        );

        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (event.shiftKey &&
            document.activeElement === first) {

            event.preventDefault();
            last.focus();

        } else if (!event.shiftKey &&
                   document.activeElement === last) {

            event.preventDefault();
            first.focus();
        }
    }
});

/* ========================================
   SETTINGS NAVIGATION
======================================== */

let settingsReturnScreen = "homeScreen";


function openSettingsScreen() {

    const activeScreen =
        document.querySelector(".screen.active");

    if (activeScreen &&
        activeScreen.id !== "settingsScreen") {

        settingsReturnScreen = activeScreen.id;

    }

    closeGlobalMenu();

syncSettingsControls();

showScreen("settingsScreen");
}


function closeSettingsScreen() {

    const returnScreen =
        document.getElementById(settingsReturnScreen);

    showScreen(
        returnScreen
            ? settingsReturnScreen
            : "homeScreen"
    );

}

/* ========================================
   APP PREFERENCES
======================================== */

const DEFAULT_APP_PREFERENCES = Object.freeze({
    theme: "dark",
    seasonalEffects: true,
    iconAnimations: true,
    hapticFeedback: true,
    soundFeedback: true
});

let appPreferences = {
    ...DEFAULT_APP_PREFERENCES
};

function loadAppPreferences() {

    appPreferences = {
        ...DEFAULT_APP_PREFERENCES
    };

    try {

        const savedPreferences =
            localStorage.getItem("appPreferences");

        if (!savedPreferences) {
            return;
        }

        const parsed = JSON.parse(savedPreferences);

        if (!parsed || typeof parsed !== "object") {
            return;
        }

        if (["dark", "light"].includes(parsed.theme)) {
            appPreferences.theme = parsed.theme;
        }

        const booleanPreferences = [
    "seasonalEffects",
    "iconAnimations",
    "hapticFeedback",
    "soundFeedback"
];

        booleanPreferences.forEach(key => {

            if (typeof parsed[key] === "boolean") {
                appPreferences[key] = parsed[key];
            }

        });

    } catch (error) {

        console.error(
            "Unable to load app preferences:",
            error
        );

    }
}

function saveAppPreferences() {

    try {

        localStorage.setItem(
            "appPreferences",
            JSON.stringify(appPreferences)
        );

        return true;

    } catch (error) {

        console.error(
            "Unable to save app preferences:",
            error
        );

        return false;

    }
}

function updateAppPreference(key, value) {

    if (!Object.prototype.hasOwnProperty.call(
        DEFAULT_APP_PREFERENCES, key
    )) {
        return false;
    }

    if (key === "theme") {

        if (!["dark", "light"].includes(value)) {
            return false;
        }

    } else if (typeof value !== "boolean") {

        return false;

    }

    const previousValue = appPreferences[key];

    appPreferences[key] = value;

    if (!saveAppPreferences()) {

        appPreferences[key] = previousValue;

        return false;

    }

    return true;
}

function syncSettingsControls() {

    document.getElementById(
        "themePreference"
    ).value = appPreferences.theme;

    document.getElementById(
        "seasonalEffectsPreference"
    ).checked = appPreferences.seasonalEffects;

    document.getElementById(
        "iconAnimationsPreference"
    ).checked = appPreferences.iconAnimations;

    document.getElementById(
        "hapticFeedbackPreference"
    ).checked = appPreferences.hapticFeedback;

    document.getElementById(
    "soundFeedbackPreference"
).checked = appPreferences.soundFeedback;

}

/* ========================================
   APP THEME MANAGEMENT
======================================== */

function applyAppTheme() {

    document.documentElement.dataset.theme =
        appPreferences.theme;

}

function changeAppTheme(theme) {

    const saved = updateAppPreference("theme", theme);

    if (!saved) {

        syncSettingsControls();

        alert("Unable to save your theme preference.");

        return;

    }

    applyAppTheme();

    syncSettingsControls();

}

loadAppPreferences();
applyAppTheme();
syncSettingsControls();



/* ========================================
   SEASONAL EFFECTS MANAGER
======================================== */

let snowfallActive = false;


/* Snowfall Schedule */

function isSnowfallSeason(date = new Date()) {

    const month = date.getMonth();

    return (
        month === 11 ||
        month === 0 ||
        month === 1
    );
}


/* Start Snowfall */

function startSnowfall() {

    if (snowfallActive) return;

    const container =
        document.getElementById("snowBackground");

    if (!container) return;

    container.replaceChildren();

    initializeSnowfall();

    snowfallActive = true;
}


/* Stop Snowfall */

function stopSnowfall() {

    const container =
        document.getElementById("snowBackground");

    if (container && container.childElementCount) {

        container.replaceChildren();

    }

    snowfallActive = false;
}


/* Snowfall Controller */

function updateSeasonalSnowfall() {

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        appPreferences.seasonalEffects &&
        isSnowfallSeason() &&
        !document.hidden &&
        !reducedMotion
    ) {

        startSnowfall();

    } else {

        stopSnowfall();

    }
}


/* Central Seasonal Effects Controller */

function updateSeasonalEffects() {

    updateSeasonalSnowfall();

    updateSeasonalFireworks();

}


/* Settings Toggle */

function changeSeasonalEffects(enabled) {

    const saved = updateAppPreference(
        "seasonalEffects",
        enabled
    );

    syncSettingsControls();

    if (!saved) {

        alert("Unable to save your preference.");

        return;
    }

    updateSeasonalEffects();
}

/* ========================================
   ICON ANIMATION SYSTEM
======================================== */

function applyIconAnimationPreference() {

    document.documentElement.dataset.iconAnimations =
        appPreferences.iconAnimations
            ? "enabled"
            : "disabled";

}


function changeIconAnimations(enabled) {

    const saved = updateAppPreference(
        "iconAnimations",
        enabled
    );

    syncSettingsControls();

    if (!saved) {

        alert("Unable to save your preference.");

        return;

    }

    applyIconAnimationPreference();

}

/* ========================================
   HISTORICAL DAILY PURCHASE MANAGEMENT
======================================== */

function createDailyPurchaseEditButton(
    dateKey,
    categoryId,
    purchase
) {

    const button = document.createElement("button");

    button.type = "button";

    button.className = "otpEditPurchaseButton";

    button.textContent = "✎";

    button.title = "Edit Purchase";

    button.setAttribute(
        "aria-label",
        "Edit purchase: " + purchase.name
    );


    button.addEventListener("click", event => {

    event.stopPropagation();

    openDailyPurchaseEditScreen(
        dateKey,
        categoryId,
        purchase.id
    );

});


    return button;

}

let selectedHistoricalDailyPurchase = null;


function getHistoricalDailyPurchase(
    dateKey,
    categoryId,
    purchaseId
) {

    const activity =
        dailyActivity[dateKey]?.[categoryId];

    if (!activity) return null;

    return activity.purchases.find(
        purchase => purchase.id === purchaseId
    ) || null;

}


function openDailyPurchaseEditScreen(
    dateKey,
    categoryId,
    purchaseId
) {

    const purchase = getHistoricalDailyPurchase(
        dateKey,
        categoryId,
        purchaseId
    );

    if (!purchase) return;


    const activity =
        dailyActivity[dateKey][categoryId];


    selectedHistoricalDailyPurchase = {

        dateKey: dateKey,

        categoryId: categoryId,

        purchaseId: purchaseId

    };


    // Populate purchase information

    document.getElementById(
        "dailyEditPurchaseDate"
    ).textContent = formatOTPPurchaseDate(dateKey);


    document.getElementById(
        "dailyEditCategoryName"
    ).textContent = activity.categoryName;


    document.getElementById(
        "dailyEditNameInput"
    ).value = purchase.name;


    document.getElementById(
        "dailyEditCostInput"
    ).value = (purchase.price / 100).toFixed(2);


    // Reset validation

    document.getElementById(
        "dailyEditValidationMessage"
    ).textContent = "";


    // Editing and deletion will be enabled later

    document.getElementById(
        "saveDailyEditButton"
    ).disabled = true;


    document.getElementById(
        "deleteDailyHistoricalPurchaseButton"
    ).disabled = false;


    showScreen("dailyPurchaseEditScreen");
    validateDailyPurchaseEditInput();

}


function closeDailyPurchaseEditScreen() {

    selectedHistoricalDailyPurchase = null;

    showScreen("calendarScreen");

}

function getSelectedHistoricalDailyPurchase() {

    if (!selectedHistoricalDailyPurchase) {
        return null;
    }

    const {
        dateKey,
        categoryId,
        purchaseId
    } = selectedHistoricalDailyPurchase;

    return getHistoricalDailyPurchase(
        dateKey,
        categoryId,
        purchaseId
    );

}

function validateDailyPurchaseEditInput() {

    const purchase =
        getSelectedHistoricalDailyPurchase();

    const nameInput = document.getElementById(
        "dailyEditNameInput"
    );

    const costInput = document.getElementById(
        "dailyEditCostInput"
    );

    const validationMessage = document.getElementById(
        "dailyEditValidationMessage"
    );

    const successMessage = document.getElementById(
        "dailyEditSuccessMessage"
    );

    const saveButton = document.getElementById(
        "saveDailyEditButton"
    );


    // Reset validation state

    nameInput.classList.remove("dailyEditInputInvalid");

    costInput.classList.remove("dailyEditInputInvalid");

    validationMessage.textContent = "";

    successMessage.textContent = "";

    successMessage.hidden = true;

    saveButton.disabled = true;


    // Ensure the purchase still exists

    if (!purchase) {

        validationMessage.textContent =
            "This purchase could not be found.";

        return false;

    }


    // Retrieve input values

    const name = nameInput.value.trim();

    const cost = parseAllowanceInput(
        costInput.value.trim()
    );

    const errors = [];


    // Validate purchase name

    if (name.length === 0 || name.length > 100) {

        nameInput.classList.add(
            "dailyEditInputInvalid"
        );

        errors.push(
            "Enter a purchase name between "
            + "1 and 100 characters."
        );

    }


    // Validate purchase cost

    if (
        cost === null ||
        !Number.isSafeInteger(cost) ||
        cost <= 0
    ) {

        costInput.classList.add(
            "dailyEditInputInvalid"
        );

        errors.push(
            "Please enter a valid cost "
            + "greater than $0.00."
        );

    }


    // Display validation errors

    if (errors.length > 0) {

        validationMessage.textContent =
            errors.join(" ");

        return false;

    }


    // Check whether anything has changed

    const hasChanges =
        name !== purchase.name ||
        cost !== purchase.price;

    if (!hasChanges) {

        return false;

    }


    // Valid changes detected

    saveButton.disabled = false;

    return true;

}

function saveDailyPurchaseChanges() {

    // Validate again before saving

    if (!validateDailyPurchaseEditInput()) {
        return;
    }

    const purchase =
        getSelectedHistoricalDailyPurchase();

    if (!purchase) return;


    const nameInput = document.getElementById(
        "dailyEditNameInput"
    );

    const costInput = document.getElementById(
        "dailyEditCostInput"
    );

    const validationMessage = document.getElementById(
        "dailyEditValidationMessage"
    );

    const successMessage = document.getElementById(
        "dailyEditSuccessMessage"
    );


    // Retrieve validated changes

    const newName = nameInput.value.trim();

    const newPrice = parseAllowanceInput(
        costInput.value.trim()
    );


    // Preserve original values

    const originalName = purchase.name;

    const originalPrice = purchase.price;


    // Update the individual purchase

    purchase.name = newName;

    purchase.price = newPrice;


    // Save changes

    try {

        saveDailyActivity();

    } catch (error) {

        // Restore original values if saving fails

        purchase.name = originalName;

        purchase.price = originalPrice;

        validateDailyPurchaseEditInput();

        validationMessage.textContent =
            "Unable to save purchase changes. "
            + "Please try again.";

        console.error(
            "Daily purchase update failed:",
            error
        );

        return;

    }


    // Normalize displayed input values

    nameInput.value = purchase.name;

    costInput.value =
        (purchase.price / 100).toFixed(2);


    // Reset validation

    validateDailyPurchaseEditInput();


    // Refresh financial displays

    renderDailyCategories();

    updateDailyCategoryScreen();

    renderCalendar();

    renderCalendarDayDetails(
        selectedCalendarDate
    );


    // Display success confirmation

    successMessage.textContent =
        "Purchase updated successfully!";

    successMessage.hidden = false;

}

function openDailyPurchaseDeleteScreen() {

    const purchase =
        getSelectedHistoricalDailyPurchase();

    if (!purchase) return;

    const {
        dateKey,
        categoryId
    } = selectedHistoricalDailyPurchase;

    const activity =
        dailyActivity[dateKey][categoryId];


    // Populate confirmation details

    document.getElementById(
        "dailyDeletePurchaseCategory"
    ).textContent = activity.categoryName;

    document.getElementById(
        "dailyDeletePurchaseName"
    ).textContent = purchase.name;

    document.getElementById(
        "dailyDeletePurchaseCost"
    ).textContent = formatCurrency(purchase.price);

    document.getElementById(
        "dailyDeletePurchaseDate"
    ).textContent = formatOTPPurchaseDate(dateKey);


    // Reset confirmation state

    document.getElementById(
        "dailyDeleteValidationMessage"
    ).textContent = "";

    document.getElementById(
        "confirmDailyPurchaseDeleteButton"
    ).disabled = false;


    showScreen("dailyPurchaseDeleteScreen");

}

function cancelDailyPurchaseDelete() {

    showScreen("dailyPurchaseEditScreen");

}

function deleteSelectedHistoricalDailyPurchase() {

    if (!selectedHistoricalDailyPurchase) {
        return;
    }

    const {
        dateKey,
        categoryId,
        purchaseId
    } = selectedHistoricalDailyPurchase;

    const dayActivity = dailyActivity[dateKey];

    const activity = dayActivity?.[categoryId];

    const confirmButton = document.getElementById(
        "confirmDailyPurchaseDeleteButton"
    );

    const validationMessage = document.getElementById(
        "dailyDeleteValidationMessage"
    );

    if (confirmButton.disabled) return;

    validationMessage.textContent = "";


    // Locate the exact purchase

    const purchaseIndex =
        activity?.purchases.findIndex(
            purchase => purchase.id === purchaseId
        ) ?? -1;

    if (purchaseIndex === -1) {

        validationMessage.textContent =
            "This purchase could not be found.";

        return;

    }


    // Prevent duplicate submissions

    confirmButton.disabled = true;


    // Preserve original activity for rollback

    const originalDayActivity =
        JSON.parse(JSON.stringify(dayActivity));


    // Remove the individual purchase

    activity.purchases.splice(purchaseIndex, 1);


    // Remove empty category activity

    if (
        activity.purchases.length === 0 &&
        !activity.noSpend
    ) {

        delete dayActivity[categoryId];

    }


    // Remove empty day activity

    if (Object.keys(dayActivity).length === 0) {

        delete dailyActivity[dateKey];

    }


    // Save updated activity

    try {

        const saved = saveDailyActivity();

        if (saved === false) {
            throw new Error("Unable to save daily activity.");
        }

    } catch (error) {

        // Restore original activity

        dailyActivity[dateKey] = originalDayActivity;

        confirmButton.disabled = false;

        validationMessage.textContent =
            "Unable to delete this purchase. "
            + "Please try again.";

        console.error(
            "Daily purchase deletion failed:",
            error
        );

        return;

    }


    // Clear purchase selection

    selectedHistoricalDailyPurchase = null;


    // Refresh financial displays

    renderDailyCategories();

    updateDailyCategoryScreen();

    renderCalendar();


    // Return to the original calendar day

    selectedCalendarDate = dateKey;

    showScreen("calendarScreen");

    renderCalendarDayDetails(dateKey);

}

/* ========================================
   QUICK PURCHASE MANAGEMENT
======================================== */

function resolveQuickPurchase(shortcut) {

    if (!shortcut || typeof shortcut !== "object") {
        return null;
    }

    const category = dailyCategories.find(
        item => item.id === shortcut.categoryId
    );

    if (!category) return null;

    const option = category.purchaseOptions.find(
        item => item.id === shortcut.optionId
    );

    if (!option) return null;

    return {
        category,
        option
    };

}


/* Validate stored shortcuts */

function validateQuickPurchases(shortcuts) {

    if (!Array.isArray(shortcuts)) return [];

    const validShortcuts = [];
    const usedIcons = new Set();
    const usedPositions = new Set();

    for (const shortcut of shortcuts) {

        if (validShortcuts.length >= MAX_QUICK_PURCHASES) break;

        if (!resolveQuickPurchase(shortcut)) continue;

        if (
            typeof shortcut.iconId !== "string" ||
            !shortcut.iconId.trim()
        ) continue;

        const iconId = shortcut.iconId.trim();

        const duplicateOption = validShortcuts.some(item =>
            item.categoryId === shortcut.categoryId &&
            item.optionId === shortcut.optionId
        );

        if (duplicateOption || usedIcons.has(iconId)) continue;

        let position = shortcut.position;

        if (
            !Number.isInteger(position) ||
            position < 1 ||
            position > MAX_QUICK_PURCHASES ||
            usedPositions.has(position)
        ) {

            position = null;

        }

        if (position !== null) {

            usedPositions.add(position);

        }

        validShortcuts.push({

            categoryId: shortcut.categoryId,
            optionId: shortcut.optionId,
            iconId,
            position

        });

        usedIcons.add(iconId);

    }

    // Assign available positions to shortcuts without one.

    for (const shortcut of validShortcuts) {

        if (shortcut.position !== null) continue;

        for (
            let position = 1;
            position <= MAX_QUICK_PURCHASES;
            position++
        ) {

            if (!usedPositions.has(position)) {

                shortcut.position = position;

                usedPositions.add(position);

                break;

            }

        }

    }

    return validShortcuts.sort(
        (a, b) => a.position - b.position
    );

}


/* Load shortcuts */

function loadQuickPurchases() {

    try {

        const stored = JSON.parse(
            localStorage.getItem(
                QUICK_PURCHASE_STORAGE_KEY
            ) || "[]"
        );

        quickPurchases =
            validateQuickPurchases(stored);

    } catch (error) {

        console.error(
            "Unable to load Quick Purchases:",
            error
        );

        quickPurchases = [];

    }

}


/* Save shortcuts */

function saveQuickPurchases(shortcuts = quickPurchases) {

    const validated =
        validateQuickPurchases(shortcuts);

    try {

        localStorage.setItem(
            QUICK_PURCHASE_STORAGE_KEY,
            JSON.stringify(validated)
        );

        quickPurchases = validated;

        return true;

    } catch (error) {

        console.error(
            "Unable to save Quick Purchases:",
            error
        );

        return false;

    }

}


/* Retrieve valid shortcuts */

function getQuickPurchases() {

    return validateQuickPurchases(quickPurchases);

}


/* Find an existing shortcut */

function getQuickPurchase(categoryId, optionId) {

    return getQuickPurchases().find(

        shortcut =>
            shortcut.categoryId === categoryId &&
            shortcut.optionId === optionId

    ) || null;

}


/* Check icon availability */

function isQuickPurchaseIconAvailable(
    iconId,
    categoryId = null,
    optionId = null
) {

    if (
        typeof iconId !== "string" ||
        !iconId.trim()
    ) {
        return false;
    }

    return !getQuickPurchases().some(shortcut =>

        shortcut.iconId === iconId.trim() &&

        !(
            shortcut.categoryId === categoryId &&
            shortcut.optionId === optionId
        )

    );

}


/* Add or update a shortcut */

function setQuickPurchase(categoryId, optionId, iconId) {

    if (
        typeof iconId !== "string" ||
        !iconId.trim()
    ) return false;

    iconId = iconId.trim();

    const shortcut = {

        categoryId,
        optionId,
        iconId

    };

    if (!resolveQuickPurchase(shortcut)) return false;

    if (
        !isQuickPurchaseIconAvailable(
            iconId,
            categoryId,
            optionId
        )
    ) return false;

    const updatedShortcuts = getQuickPurchases();

    const existingIndex = updatedShortcuts.findIndex(item =>

        item.categoryId === categoryId &&
        item.optionId === optionId

    );

    if (existingIndex !== -1) {

        shortcut.position =
            updatedShortcuts[existingIndex].position;

        updatedShortcuts[existingIndex] = shortcut;

    } else {

        if (
            updatedShortcuts.length >= MAX_QUICK_PURCHASES
        ) return false;

        const usedPositions = new Set(

            updatedShortcuts.map(item => item.position)

        );

        for (
            let position = 1;
            position <= MAX_QUICK_PURCHASES;
            position++
        ) {

            if (!usedPositions.has(position)) {

                shortcut.position = position;

                break;

            }

        }

        updatedShortcuts.push(shortcut);

    }

    return saveQuickPurchases(updatedShortcuts);

}


/* Remove a shortcut */

function removeQuickPurchase(categoryId, optionId) {

    const updatedShortcuts =
        getQuickPurchases().filter(

            shortcut => !(
                shortcut.categoryId === categoryId &&
                shortcut.optionId === optionId
            )

        );

    return saveQuickPurchases(updatedShortcuts);

}


/* Retrieve current purchase information */

function getQuickPurchaseDetails() {

    return getQuickPurchases().map(shortcut => {

        const resolved = resolveQuickPurchase(shortcut);

        return {

            categoryId: shortcut.categoryId,
            optionId: shortcut.optionId,
            iconId: shortcut.iconId,
            position: shortcut.position,

            categoryName: resolved.category.name,
            name: resolved.option.name,
            price: resolved.option.price

        };

    });

}

/* ========================================
   TEMPORARY QUICK PURCHASE ICON LIBRARY
======================================== */

const QUICK_PURCHASE_ICONS = [

    { id: "coffee-01", symbol: "☕", name: "Coffee" },

    { id: "iced-coffee-01", symbol: "🧋", name: "Iced Coffee" },

    { id: "soft-drink-01", symbol: "🥤", name: "Soft Drink" },

    { id: "tea-01", symbol: "🍵", name: "Tea" },

    { id: "donut-01", symbol: "🍩", name: "Donut" },

    { id: "sandwich-01", symbol: "🥪", name: "Sandwich" },

    { id: "burger-01", symbol: "🍔", name: "Burger" },

    { id: "pizza-01", symbol: "🍕", name: "Pizza" },

    { id: "chocolate-01", symbol: "🍫", name: "Chocolate" },

    { id: "gas-01", symbol: "⛽", name: "Gas" },

    { id: "groceries-01", symbol: "🛒", name: "Groceries" },

    { id: "water-01", symbol: "💧", name: "Water" },

    { id: "snack-01", symbol: "🍿", name: "Snack" },

    { id: "parking-01", symbol: "🅿️", name: "Parking" },

    { id: "shopping-01", symbol: "🛍️", name: "Shopping" },

    { id: "general-01", symbol: "💵", name: "General" }

];

/* ========================================
   QUICK PURCHASE CONFIGURATION UI
======================================== */

function updateQuickPurchaseConfig() {

    const category = getSelectedDailyCategory();

    const option = getSelectedPurchaseOption();

    if (!category || !option) return;


    const shortcuts = getQuickPurchases();

    const shortcut = getQuickPurchase(
        category.id,
        option.id
    );

    const count = shortcuts.length;

    const configureButton = document.getElementById(
        "configureQuickPurchaseButton"
    );

    const removeButton = document.getElementById(
        "removeQuickPurchaseButton"
    );

    const status = document.getElementById(
        "quickPurchaseConfigStatus"
    );


    document.getElementById(
        "quickPurchaseConfigCount"
    ).textContent = `${count}/${MAX_QUICK_PURCHASES} shortcuts used`;


    document.getElementById(
        "quickPurchaseIconPicker"
    ).hidden = true;


    document.getElementById(
        "quickPurchaseConfigMessage"
    ).textContent = "";


    status.classList.toggle(
        "quickPurchaseEnabled",
        Boolean(shortcut)
    );


    if (shortcut) {

        const icon = QUICK_PURCHASE_ICONS.find(
            item => item.id === shortcut.iconId
        );

        status.textContent =
            `${icon?.symbol || "⚡"} Quick Purchase enabled`;

        configureButton.textContent = "Change Icon";

        configureButton.disabled = false;

        removeButton.hidden = false;

    } else {

        status.textContent =
            "Not configured as a Quick Purchase.";

        configureButton.textContent =
            count >= MAX_QUICK_PURCHASES
                ? "Shortcut Limit Reached"
                : "Add to Quick Purchases";

        configureButton.disabled =
            count >= MAX_QUICK_PURCHASES;

        removeButton.hidden = true;

    }

}


function toggleQuickPurchaseIconPicker() {

    const picker = document.getElementById(
        "quickPurchaseIconPicker"
    );

    if (!picker.hidden) {

        picker.hidden = true;

        return;

    }

    renderQuickPurchaseIconPicker();

    picker.hidden = false;

}


function renderQuickPurchaseIconPicker() {

    const category = getSelectedDailyCategory();

    const option = getSelectedPurchaseOption();

    if (!category || !option) return;


    const grid = document.getElementById(
        "quickPurchaseIconGrid"
    );

    grid.replaceChildren();


    const shortcuts = getQuickPurchaseDetails();

    const currentShortcut = getQuickPurchase(
        category.id,
        option.id
    );


    QUICK_PURCHASE_ICONS.forEach(icon => {

        const available =
            isQuickPurchaseIconAvailable(
                icon.id,
                category.id,
                option.id
            );

        const owner = shortcuts.find(
            shortcut => shortcut.iconId === icon.id
        );


        const button = document.createElement("button");

        button.type = "button";

        button.className = "quickPurchaseIconChoice";

        button.disabled = !available;


        if (currentShortcut?.iconId === icon.id) {

            button.classList.add("selectedIcon");

        }


        const symbol = document.createElement("span");

        symbol.textContent = icon.symbol;


        const label = document.createElement("small");

        label.textContent = !available && owner
            ? owner.name
            : icon.name;


        button.append(symbol, label);


        button.setAttribute(
            "aria-label",
            !available && owner
                ? `${icon.name}, used by ${owner.name}`
                : `Select ${icon.name}`
        );


        button.addEventListener("click", () => {

            assignSelectedQuickPurchaseIcon(icon.id);

        });


        grid.appendChild(button);

    });

}


function assignSelectedQuickPurchaseIcon(iconId) {

    const category = getSelectedDailyCategory();

    const option = getSelectedPurchaseOption();

    if (!category || !option) return;


    if (!QUICK_PURCHASE_ICONS.some(
        icon => icon.id === iconId
    )) {

        return;

    }


    const saved = setQuickPurchase(
        category.id,
        option.id,
        iconId
    );


    if (!saved) {

        document.getElementById(
            "quickPurchaseConfigMessage"
        ).textContent =
            "Unable to save shortcut. Please try another icon.";

        return;

    }


    updateQuickPurchaseConfig();

}


function removeSelectedQuickPurchase() {

    const category = getSelectedDailyCategory();

    const option = getSelectedPurchaseOption();

    if (!category || !option) return;


    const removed = removeQuickPurchase(
        category.id,
        option.id
    );


    if (!removed) {

        document.getElementById(
            "quickPurchaseConfigMessage"
        ).textContent =
            "Unable to remove shortcut. Please try again.";

        return;

    }


    updateQuickPurchaseConfig();

}

/* ========================================
   QUICK PURCHASE MANAGEMENT SCREEN
======================================== */

let quickPurchaseReturnScreen = "homeScreen";


function openQuickPurchaseManagementScreen() {

    const activeScreen =
        document.querySelector(".screen.active");

    if (
        activeScreen &&
        activeScreen.id !== "quickPurchaseManagementScreen"
    ) {

        quickPurchaseReturnScreen = activeScreen.id;

    }

    closeGlobalMenu();

    renderQuickPurchaseManagement();

    showScreen("quickPurchaseManagementScreen");

}


function closeQuickPurchaseManagementScreen() {

    const returnScreen = document.getElementById(
        quickPurchaseReturnScreen
    );

    showScreen(
        returnScreen
            ? quickPurchaseReturnScreen
            : "homeScreen"
    );

}


function renderQuickPurchaseManagement() {

    const shortcuts = getQuickPurchaseDetails();

    const list = document.getElementById(
        "quickPurchaseManagementList"
    );

    const count = document.getElementById(
        "quickPurchaseManagementCount"
    );

    const emptyMessage = document.getElementById(
        "quickPurchaseEmptyMessage"
    );


    list.replaceChildren();


    count.textContent =
        `${shortcuts.length}/${MAX_QUICK_PURCHASES} shortcuts configured`;


    count.classList.toggle(

        "limitReached",

        shortcuts.length >= MAX_QUICK_PURCHASES

    );


    emptyMessage.hidden = shortcuts.length !== 0;

    const limitReached =
    shortcuts.length >= MAX_QUICK_PURCHASES;

document.getElementById(
    "addQuickPurchaseButton"
).disabled = limitReached;

document.getElementById(
    "quickPurchaseAddLimitMessage"
).textContent = limitReached

    ? "Maximum of eight Quick Purchases reached."

    : "";


    shortcuts.forEach(shortcut => {

        const icon = QUICK_PURCHASE_ICONS.find(
            item => item.id === shortcut.iconId
        );


        const row = document.createElement("div");

        row.className =
    "quickPurchaseManagementRow reorderableExpenseRow";

        row.dataset.categoryId = shortcut.categoryId;

        row.dataset.optionId = shortcut.optionId;

        const positionElement = document.createElement("div");

positionElement.className = "quickPurchasePosition";

positionElement.textContent = shortcut.position;

positionElement.title = `Wheel position ${shortcut.position}`;

positionElement.setAttribute(
    "aria-label",
    `Wheel position ${shortcut.position}`
);


        const iconElement = document.createElement("div");

        iconElement.className = "quickPurchaseManagementIcon";

        iconElement.textContent = icon?.symbol || "⚡";


        const info = document.createElement("div");

        info.className = "quickPurchaseManagementInfo";


        const name = document.createElement("div");

        name.className = "quickPurchaseManagementName";

        name.textContent = shortcut.name;


        const category = document.createElement("div");

        category.className = "quickPurchaseManagementCategory";

        category.textContent = shortcut.categoryName;


        const price = document.createElement("div");

        price.className = "quickPurchaseManagementPrice";

        price.textContent = formatCurrency(shortcut.price);


        info.append(name, category, price);


// Shortcut settings button

const settingsButton = document.createElement("button");

settingsButton.type = "button";

settingsButton.className =
    "quickPurchaseManagementSettings";

settingsButton.textContent = "⚙";

settingsButton.setAttribute(
    "aria-label",
    `Manage ${shortcut.name} shortcut`
);

settingsButton.addEventListener("click", () => {

    openQuickPurchaseEditScreen(
        shortcut.categoryId,
        shortcut.optionId
    );

});


// Quick Purchase drag handle

const dragHandle = createExpenseDragHandle();

dragHandle.setAttribute(
    "aria-label",
    `Drag to reorder ${shortcut.name} shortcut`
);

dragHandle.disabled = shortcuts.length < 2;


row.append(
    positionElement,
    iconElement,
    info,
    settingsButton,
    dragHandle
);

    list.appendChild(row);

    });


    initializeExpenseReordering(

        list,

        reorderQuickPurchases

    );

}

/* ========================================
   QUICK PURCHASE SHORTCUT SETTINGS
======================================== */

let selectedManagedQuickPurchase = null;


function openQuickPurchaseEditScreen(categoryId, optionId) {

    const shortcut = getQuickPurchase(
        categoryId,
        optionId
    );

    if (!shortcut) return;


    selectedManagedQuickPurchase = {

        categoryId,

        optionId

    };


    updateQuickPurchaseEditScreen();

    showScreen("quickPurchaseEditScreen");

}


function getSelectedManagedQuickPurchase() {

    if (!selectedManagedQuickPurchase) {
        return null;
    }

    return getQuickPurchase(

        selectedManagedQuickPurchase.categoryId,

        selectedManagedQuickPurchase.optionId

    );

}


function updateQuickPurchaseEditScreen() {

    const shortcut =
        getSelectedManagedQuickPurchase();

    if (!shortcut) {

        closeQuickPurchaseEditScreen();

        return;

    }


    const resolved =
        resolveQuickPurchase(shortcut);

    const icon = QUICK_PURCHASE_ICONS.find(
        item => item.id === shortcut.iconId
    );


    document.getElementById(
        "quickPurchaseEditName"
    ).textContent = resolved.option.name;


    document.getElementById(
        "quickPurchaseEditCategory"
    ).textContent = resolved.category.name;


    document.getElementById(
        "quickPurchaseEditIcon"
    ).textContent = icon?.symbol || "⚡";


    document.getElementById(
        "quickPurchaseEditPrice"
    ).textContent = formatCurrency(
        resolved.option.price
    );


    document.getElementById(
        "quickPurchaseEditIconPicker"
    ).hidden = true;


    document.getElementById(
        "quickPurchaseEditMessage"
    ).textContent = "";

}


function closeQuickPurchaseEditScreen() {

    selectedManagedQuickPurchase = null;

    renderQuickPurchaseManagement();

    showScreen("quickPurchaseManagementScreen");

}


function toggleQuickPurchaseEditIconPicker() {

    const picker = document.getElementById(
        "quickPurchaseEditIconPicker"
    );

    if (!picker.hidden) {

        picker.hidden = true;

        return;

    }

    if (!getSelectedManagedQuickPurchase()) {
        return;
    }

    renderQuickPurchaseEditIconPicker();

    picker.hidden = false;

}


function renderQuickPurchaseEditIconPicker() {

    const shortcut =
        getSelectedManagedQuickPurchase();

    if (!shortcut) return;


    const grid = document.getElementById(
        "quickPurchaseEditIconGrid"
    );

    grid.replaceChildren();


    const shortcuts = getQuickPurchaseDetails();


    QUICK_PURCHASE_ICONS.forEach(icon => {

        const available =
            isQuickPurchaseIconAvailable(

                icon.id,

                shortcut.categoryId,

                shortcut.optionId

            );


        const owner = shortcuts.find(
            item => item.iconId === icon.id
        );


        const button = document.createElement("button");

        button.type = "button";

        button.className = "quickPurchaseIconChoice";

        button.disabled = !available;


        if (shortcut.iconId === icon.id) {

            button.classList.add("selectedIcon");

        }


        const symbol = document.createElement("span");

        symbol.textContent = icon.symbol;


        const label = document.createElement("small");

        label.textContent = !available && owner
            ? owner.name
            : icon.name;


        button.append(symbol, label);


        button.setAttribute(

            "aria-label",

            !available && owner
                ? `${icon.name}, used by ${owner.name}`
                : `Select ${icon.name}`

        );


        button.addEventListener("click", () => {

            changeManagedQuickPurchaseIcon(icon.id);

        });


        grid.appendChild(button);

    });

}


function changeManagedQuickPurchaseIcon(iconId) {

    const shortcut =
        getSelectedManagedQuickPurchase();

    if (!shortcut) return;


    if (!QUICK_PURCHASE_ICONS.some(
        icon => icon.id === iconId
    )) {

        return;

    }


    const saved = setQuickPurchase(

        shortcut.categoryId,

        shortcut.optionId,

        iconId

    );


    if (!saved) {

        document.getElementById(
            "quickPurchaseEditMessage"
        ).textContent =
            "Unable to change icon. Please try again.";

        return;

    }


    updateQuickPurchaseEditScreen();

}


function removeManagedQuickPurchase() {

    const shortcut =
        getSelectedManagedQuickPurchase();

    if (!shortcut) return;


    const removed = removeQuickPurchase(

        shortcut.categoryId,

        shortcut.optionId

    );


    if (!removed) {

        document.getElementById(
            "quickPurchaseEditMessage"
        ).textContent =
            "Unable to remove shortcut. Please try again.";

        return;

    }


    closeQuickPurchaseEditScreen();

}

/* ========================================
   ADD QUICK PURCHASE
======================================== */

let newQuickPurchaseCategoryId = null;

let newQuickPurchaseOptionId = null;


/* Open shortcut creation */

function openQuickPurchaseAddScreen() {

    if (
        getQuickPurchases().length >= MAX_QUICK_PURCHASES
    ) {

        return;

    }

    newQuickPurchaseCategoryId = null;

    newQuickPurchaseOptionId = null;

    showQuickPurchaseCategorySelection();

}


/* Cancel shortcut creation */

function closeQuickPurchaseAddScreen() {

    newQuickPurchaseCategoryId = null;

    newQuickPurchaseOptionId = null;

    renderQuickPurchaseManagement();

    showScreen("quickPurchaseManagementScreen");

}


/* Find available options in a category */

function getAvailableQuickPurchaseOptions(category) {

    if (!category || !Array.isArray(category.purchaseOptions)) {

        return [];

    }

    return category.purchaseOptions.filter(option =>

        !getQuickPurchase(category.id, option.id)

    );

}


/* Reusable selection button */

function createQuickPurchaseSelectionButton(
    name,
    detail,
    trailingText,
    disabled,
    action
) {

    const button = document.createElement("button");

    button.type = "button";

    button.className = "quickPurchaseSelectionButton";

    button.disabled = disabled;


    const info = document.createElement("div");

    info.className = "quickPurchaseSelectionInfo";


    const nameElement = document.createElement("div");

    nameElement.className = "quickPurchaseSelectionName";

    nameElement.textContent = name;

    info.appendChild(nameElement);


    if (detail) {

        const detailElement = document.createElement("div");

        detailElement.className =
            "quickPurchaseSelectionDetail";

        detailElement.textContent = detail;

        info.appendChild(detailElement);

    }


    const trailing = document.createElement("div");

    trailing.className = "quickPurchaseSelectionPrice";

    trailing.textContent = trailingText;


    button.append(info, trailing);

    button.addEventListener("click", action);

    return button;

}


/* Category selection */

function showQuickPurchaseCategorySelection() {

    newQuickPurchaseCategoryId = null;

    newQuickPurchaseOptionId = null;


    const list = document.getElementById(
        "quickPurchaseCategorySelectionList"
    );

    const message = document.getElementById(
        "quickPurchaseCategoryEmptyMessage"
    );

    list.replaceChildren();

    message.textContent = "";


    let availableCategoryCount = 0;


    dailyCategories.forEach(category => {

        const availableOptions =
            getAvailableQuickPurchaseOptions(category);

        const availableCount = availableOptions.length;

        const disabled = availableCount === 0;


        if (!disabled) {

            availableCategoryCount++;

        }


        let detail;

        if (category.purchaseOptions.length === 0) {

            detail = "No purchase options";

        } else if (disabled) {

            detail = "All purchase options configured";

        } else {

            detail = `${availableCount} available ${
                availableCount === 1 ? "option" : "options"
            }`;

        }


        const button =
            createQuickPurchaseSelectionButton(

                category.name,

                detail,

                disabled ? "" : "›",

                disabled,

                () => {

                    newQuickPurchaseCategoryId = category.id;

                    showQuickPurchaseOptionSelection();

                }

            );


        list.appendChild(button);

    });


    if (availableCategoryCount === 0) {

        message.textContent =
            "No available purchase options. Create a new " +
            "purchase option in Daily Expenses first.";

    }


    showScreen("quickPurchaseAddScreen");

}


/* Purchase option selection */

function showQuickPurchaseOptionSelection() {

    newQuickPurchaseOptionId = null;


    const category = dailyCategories.find(
        item => item.id === newQuickPurchaseCategoryId
    );

    if (!category) {

        showQuickPurchaseCategorySelection();

        return;

    }


    document.getElementById(
        "quickPurchaseSelectedCategoryName"
    ).textContent = category.name;


    const list = document.getElementById(
        "quickPurchaseOptionSelectionList"
    );

    list.replaceChildren();


    category.purchaseOptions.forEach(option => {

        const alreadyConfigured = Boolean(

            getQuickPurchase(category.id, option.id)

        );


        const button =
            createQuickPurchaseSelectionButton(

                option.name,

                alreadyConfigured
                    ? "Already configured"
                    : "",

                formatCurrency(option.price),

                alreadyConfigured,

                () => {

                    newQuickPurchaseOptionId = option.id;

                    showQuickPurchaseNewIconSelection();

                }

            );


        list.appendChild(button);

    });


    showScreen("quickPurchaseOptionSelectScreen");

}


/* Icon selection */

function showQuickPurchaseNewIconSelection() {

    const resolved = resolveQuickPurchase({

        categoryId: newQuickPurchaseCategoryId,

        optionId: newQuickPurchaseOptionId

    });


    if (!resolved) {

        showQuickPurchaseOptionSelection();

        return;

    }


    document.getElementById(
        "quickPurchaseNewIconName"
    ).textContent = resolved.option.name;


    document.getElementById(
        "quickPurchaseNewIconMessage"
    ).textContent = "";


    const grid = document.getElementById(
        "quickPurchaseNewIconGrid"
    );

    grid.replaceChildren();


    const shortcuts = getQuickPurchaseDetails();


    QUICK_PURCHASE_ICONS.forEach(icon => {

        const available =
            isQuickPurchaseIconAvailable(icon.id);


        const owner = shortcuts.find(
            shortcut => shortcut.iconId === icon.id
        );


        const button = document.createElement("button");

        button.type = "button";

        button.className = "quickPurchaseIconChoice";

        button.disabled = !available;


        const symbol = document.createElement("span");

        symbol.textContent = icon.symbol;


        const label = document.createElement("small");

        label.textContent = !available && owner

            ? owner.name

            : icon.name;


        button.append(symbol, label);


        button.setAttribute(

            "aria-label",

            !available && owner

                ? `${icon.name}, used by ${owner.name}`

                : `Select ${icon.name}`

        );


        button.addEventListener("click", () => {

            saveNewQuickPurchase(icon.id);

        });


        grid.appendChild(button);

    });


    showScreen("quickPurchaseNewIconScreen");

}


/* Save the new shortcut */

function saveNewQuickPurchase(iconId) {

    const message = document.getElementById(
        "quickPurchaseNewIconMessage"
    );

    message.textContent = "";


    if (
        !newQuickPurchaseCategoryId ||
        !newQuickPurchaseOptionId
    ) {

        return;

    }


    if (
        getQuickPurchases().length >= MAX_QUICK_PURCHASES
    ) {

        message.textContent =
            "Maximum of eight Quick Purchases reached.";

        return;

    }


    if (getQuickPurchase(

        newQuickPurchaseCategoryId,

        newQuickPurchaseOptionId

    )) {

        message.textContent =
            "This purchase already has a shortcut.";

        return;

    }


    if (!QUICK_PURCHASE_ICONS.some(
        icon => icon.id === iconId
    )) {

        return;

    }


    const saved = setQuickPurchase(

        newQuickPurchaseCategoryId,

        newQuickPurchaseOptionId,

        iconId

    );


    if (!saved) {

        message.textContent =
            "Unable to save shortcut. Please try again.";

        return;

    }


    closeQuickPurchaseAddScreen();

}

/* ========================================
   QUICK PURCHASE REORDERING
======================================== */

function reorderQuickPurchases(oldIndex, newIndex) {

    const updatedShortcuts = getQuickPurchases();

    // Preserve the currently occupied wheel positions.

    const occupiedPositions = updatedShortcuts
        .map(shortcut => shortcut.position)
        .sort((a, b) => a - b);

    // Reorder the shortcuts using our existing helper.

    const reordered = reorderExpenseArray(
        updatedShortcuts,
        oldIndex,
        newIndex
    );

    if (!reordered) {

        renderQuickPurchaseManagement();

        return;

    }

    // Assign positions according to the new order.

    updatedShortcuts.forEach((shortcut, index) => {

        shortcut.position = occupiedPositions[index];

    });

    // Save the updated positions.

    const saved = saveQuickPurchases(updatedShortcuts);

    if (!saved) {

        renderQuickPurchaseManagement();

        alert(
            "Unable to save shortcut order. Please try again."
        );

        return;

    }

    renderQuickPurchaseManagement();

}

/* ========================================
   QUICK PURCHASE GESTURE DETECTION
======================================== */

const QUICK_PURCHASE_HOLD_DURATION = 350;

const QUICK_PURCHASE_MOVEMENT_TOLERANCE = 12;


let quickPurchaseGesture = null;


/* Start gesture */

function startQuickPurchaseGesture(event) {

    if (!event.isPrimary || event.button !== 0) {

        return;

    }

    if (quickPurchaseGesture) return;

        clearQuickPurchaseConfirmation();


    const button = event.currentTarget;


    quickPurchaseGesture = {

        pointerId: event.pointerId,

        startX: event.clientX,

        startY: event.clientY,

        longPress: false,

        cancelled: false,

        timer: null

    };


    button.setPointerCapture(event.pointerId);


    quickPurchaseGesture.timer = setTimeout(() => {

        activateQuickPurchaseLongPress();

    }, QUICK_PURCHASE_HOLD_DURATION);

}


/* Activate long press */

function activateQuickPurchaseLongPress() {

    const gesture = quickPurchaseGesture;

    if (!gesture || gesture.cancelled) return;


    gesture.longPress = true;


    const button = document.getElementById(
        "quickPurchaseButton"
    );


    button.classList.add("quickPurchaseHolding");


    button.querySelector(":scope > span")
        .textContent = "Release to Cancel";


    openQuickPurchaseWheel();

    playHapticFeedback("wheelOpen");
    playSoundFeedback("wheelOpen");

}


/* Track movement */

function moveQuickPurchaseGesture(event) {

    const gesture = quickPurchaseGesture;

    if (!gesture) return;

    if (event.pointerId !== gesture.pointerId) return;

    if (gesture.cancelled) return;


    if (gesture.longPress) {

    updateQuickPurchaseWheelSelection(event);

    return;

}


    const distance = Math.hypot(

        event.clientX - gesture.startX,

        event.clientY - gesture.startY

    );


    if (distance > QUICK_PURCHASE_MOVEMENT_TOLERANCE) {

        clearTimeout(gesture.timer);

        gesture.cancelled = true;

    }

}


/* Finish gesture */

function finishQuickPurchaseGesture(event) {

    const gesture = quickPurchaseGesture;

    if (!gesture) return;

    if (event.pointerId !== gesture.pointerId) return;


    const button = event.currentTarget;

    const bounds = button.getBoundingClientRect();


    const releasedInside =

        event.clientX >= bounds.left &&

        event.clientX <= bounds.right &&

        event.clientY >= bounds.top &&

        event.clientY <= bounds.bottom;


    const isTap =

        !gesture.longPress &&

        !gesture.cancelled &&

        releasedInside;


    let purchaseToRecord = null;

    let purchaseToUndo = null;


    if (
        gesture.longPress &&
        !gesture.cancelled
    ) {

        // Verify the actual release location.

        updateQuickPurchaseWheelSelection(event);


        // Preserve the selection before resetting.

        if (selectedQuickPurchaseUndo) {

            purchaseToUndo = {
                ...selectedQuickPurchaseUndo
            };

        } else if (selectedQuickPurchase) {

            purchaseToRecord = {
                ...selectedQuickPurchase
            };

        }

    }


    // Close the wheel and end the gesture first.

    resetQuickPurchaseGesture();


    if (isTap) {

        openQuickPurchaseManagementScreen();

        return;

    }


    // Process Undo independently of purchases.

    if (purchaseToUndo) {

        undoSelectedQuickPurchase(purchaseToUndo);

        return;

    }


    if (purchaseToRecord) {

        recordSelectedQuickPurchase(purchaseToRecord);

    }

}


/* Cancel interrupted gestures */

function cancelQuickPurchaseGesture(event) {

    if (!quickPurchaseGesture) return;


    if (

        event.pointerId !== undefined &&

        event.pointerId !== quickPurchaseGesture.pointerId

    ) {

        return;

    }


    resetQuickPurchaseGesture();

}


/* Restore default button state */

function resetQuickPurchaseGesture() {

    closeQuickPurchaseWheel();

    const gesture = quickPurchaseGesture;


    quickPurchaseGesture = null;


    const button = document.getElementById(
        "quickPurchaseButton"
    );


    if (gesture) {

        clearTimeout(gesture.timer);


        if (button.hasPointerCapture(gesture.pointerId)) {

            button.releasePointerCapture(
                gesture.pointerId
            );

        }

    }


    button.classList.remove("quickPurchaseHolding");


    button.querySelector(":scope > span")
        .textContent = "Quick Purchase";

}


/* Initialize gesture detection */

function initializeQuickPurchaseGestures() {

    const button = document.getElementById(
        "quickPurchaseButton"
    );


    button.addEventListener(
        "pointerdown",
        startQuickPurchaseGesture
    );


    button.addEventListener(
        "pointermove",
        moveQuickPurchaseGesture
    );


    button.addEventListener(
        "pointerup",
        finishQuickPurchaseGesture
    );


    button.addEventListener(
        "pointercancel",
        cancelQuickPurchaseGesture
    );


    button.addEventListener(
        "lostpointercapture",
        cancelQuickPurchaseGesture
    );


    button.addEventListener("contextmenu", event => {

        event.preventDefault();

    });


    // Preserve keyboard and accessibility activation.

    button.addEventListener("click", event => {

        if (event.detail === 0) {

            openQuickPurchaseManagementScreen();

        }

    });


    window.addEventListener(
        "blur",
        cancelQuickPurchaseGesture
    );


    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            resetQuickPurchaseGesture();

        }

    });


    window.addEventListener(
        "resize",
        resetQuickPurchaseGesture
    );

}

/* ========================================
   QUICK PURCHASE RADIAL WHEEL
======================================== */

const QUICK_PURCHASE_WHEEL_RADIUS = 108;


function renderQuickPurchaseWheel() {

    const container = document.getElementById(
        "quickPurchaseWheelItems"
    );

    container.replaceChildren();

    const shortcuts = getQuickPurchaseDetails();

    for (const shortcut of shortcuts) {

        const icon = QUICK_PURCHASE_ICONS.find(
            item => item.id === shortcut.iconId
        );

        const angle =
            (shortcut.position - 1) *
            (Math.PI / 4) -
            (Math.PI / 2);

        const x =
            Math.cos(angle) *
            QUICK_PURCHASE_WHEEL_RADIUS;

        const y =
            Math.sin(angle) *
            QUICK_PURCHASE_WHEEL_RADIUS;

        const item = document.createElement("div");

        item.className = "quickPurchaseWheelItem";

        item.textContent = icon?.symbol || "⚡";

        item.style.left = `calc(50% + ${x}px)`;

        item.style.top = `calc(50% + ${y}px)`;

        item.style.setProperty(
    "--wheel-start-x",
    `${-x}px`
);

item.style.setProperty(
    "--wheel-start-y",
    `${-y}px`
);

        item.dataset.position = shortcut.position;

        item.dataset.categoryId = shortcut.categoryId;

        item.dataset.optionId = shortcut.optionId;

        container.appendChild(item);

    }

}


function openQuickPurchaseWheel() {

    clearQuickPurchaseWheelAnimation();

    const overlay = document.getElementById(
        "quickPurchaseWheelOverlay"
    );

    const wheel = document.getElementById(
        "quickPurchaseWheel"
    );

    const button = document.getElementById(
        "quickPurchaseButton"
    );

    const iconWrapper = button.querySelector(
        ".quickIconWrapper"
    );

    const bounds = iconWrapper.getBoundingClientRect();

    // Default to the centre of the Quick Purchase icon.

    let centerX = bounds.left + bounds.width / 2;

    let centerY = bounds.top + bounds.height / 2;

    // Prefer the user's actual press location.

    if (quickPurchaseGesture) {

        centerX = quickPurchaseGesture.startX;

        centerY = quickPurchaseGesture.startY;

    }

    // Complete wheel layout dimensions.

    const screenPadding = 8;

    const wheelSize = 280;

    const halfWheel = wheelSize / 2;

    const undoGap = 16;

    const undoHeight = 60;

    const totalHeight =
        wheelSize + undoGap + undoHeight;

    const viewportWidth = window.innerWidth;

    const viewportHeight = window.innerHeight;

    // Scale the entire layout when necessary.

    const scale = Math.max(
        0.1,
        Math.min(
            1,
            (viewportWidth - screenPadding * 2) / wheelSize,
            (viewportHeight - screenPadding * 2) / totalHeight
        )
    );

    // Calculate individual safe boundaries.

    const safeLeft =
        halfWheel * scale + screenPadding;

    const safeRight =
        halfWheel * scale + screenPadding;

    const safeTop =
        halfWheel * scale + screenPadding;

    const safeBottom =
        (halfWheel + undoGap + undoHeight) * scale
        + screenPadding;

    // Keep the complete layout on screen.

    centerX = Math.max(
        safeLeft,
        Math.min(
            centerX,
            viewportWidth - safeRight
        )
    );

    centerY = Math.max(
        safeTop,
        Math.min(
            centerY,
            viewportHeight - safeBottom
        )
    );

    renderQuickPurchaseWheel();

    updateQuickPurchaseUndoAvailability();

    wheel.style.left = `${centerX}px`;

    wheel.style.top = `${centerY}px`;

    wheel.style.transform =
        `translate(-50%, -50%) scale(${scale})`;

    overlay.hidden = false;

    playQuickPurchaseWheelOpening();

}


function closeQuickPurchaseWheel() {

    setQuickPurchaseWheelSelection(null);

    playQuickPurchaseWheelClosing();

}

function updateQuickPurchaseWheelSelection(event) {

    const gesture = quickPurchaseGesture;

    if (!gesture || !gesture.longPress) return;

    const movement = Math.hypot(

        event.clientX - gesture.startX,

        event.clientY - gesture.startY

    );

    // Require deliberate movement before selecting.

    if (movement < QUICK_PURCHASE_SELECTION_MOVEMENT) {

        setQuickPurchaseWheelSelection(null);

        return;

    }

const undoPurchase =
    getQuickPurchaseUndoAtPointer(event);

if (undoPurchase) {

    if (!selectedQuickPurchaseUndo) {

        setQuickPurchaseWheelSelection(null);

    }

    setQuickPurchaseUndoSelection(undoPurchase);

    return;

}

    const items = document.querySelectorAll(
        ".quickPurchaseWheelItem"
    );

    let closestItem = null;

    let closestDistance = Infinity;

    for (const item of items) {

        const bounds = item.getBoundingClientRect();

        const centerX = bounds.left + bounds.width / 2;

        const centerY = bounds.top + bounds.height / 2;

        const distance = Math.hypot(

            event.clientX - centerX,

            event.clientY - centerY

        );

        // Compensate for the selected icon's enlargement.

        const radius = bounds.width / (
            item.classList.contains("selected")
                ? 2.24
                : 2
        );

        if (
            distance <= radius &&
            distance < closestDistance
        ) {

            closestItem = item;

            closestDistance = distance;

        }

    }

    if (!closestItem) {

        setQuickPurchaseWheelSelection(null);

        return;

    }

    const shortcut = getQuickPurchaseDetails().find(
        item =>
            item.categoryId === closestItem.dataset.categoryId &&
            item.optionId === closestItem.dataset.optionId
    );

    setQuickPurchaseWheelSelection(shortcut || null);

}

function setQuickPurchaseWheelSelection(shortcut) {

    const previousSelection = selectedQuickPurchase;

const isNewSelection = Boolean(

    shortcut && (

        !previousSelection ||

        previousSelection.categoryId !== shortcut.categoryId ||

        previousSelection.optionId !== shortcut.optionId

    )

);

if (isNewSelection) {

    playHapticFeedback("purchaseSelection");
    playSoundFeedback("purchaseSelection");

}

    setQuickPurchaseUndoSelection(null);

document.getElementById(
    "quickPurchaseWheelPreviewHint"
).textContent = "Release to record";

    selectedQuickPurchase = shortcut;

    const items = document.querySelectorAll(
        ".quickPurchaseWheelItem"
    );

    const center = document.querySelector(
        ".quickPurchaseWheelCenter"
    );

    const defaultContent = document.getElementById(
        "quickPurchaseWheelDefault"
    );

    const preview = document.getElementById(
        "quickPurchaseWheelPreview"
    );

    for (const item of items) {

        const isSelected = Boolean(

            shortcut &&

            item.dataset.categoryId === shortcut.categoryId &&

            item.dataset.optionId === shortcut.optionId

        );

        item.classList.toggle("selected", isSelected);

    }

    center.classList.toggle(
        "hasSelection",
        Boolean(shortcut)
    );

    defaultContent.hidden = Boolean(shortcut);

    preview.hidden = !shortcut;

    if (shortcut) {

        document.getElementById(
            "quickPurchaseWheelPreviewName"
        ).textContent = shortcut.name;

        document.getElementById(
            "quickPurchaseWheelPreviewPrice"
        ).textContent =
            `$${(shortcut.price / 100).toFixed(2)}`;

    }

}

/* ========================================
   QUICK PURCHASE RECORDING
======================================== */

function recordSelectedQuickPurchase(shortcut) {

    if (!shortcut) return null;

    const currentShortcut = getQuickPurchase(
        shortcut.categoryId,
        shortcut.optionId
    );

    if (!currentShortcut) {

        alert("This Quick Purchase is no longer available.");

        return null;

    }


    // Invalidate the previous Undo reference
    // before recording a new purchase.

    let previousReference;

    try {

        previousReference = localStorage.getItem(
            QUICK_PURCHASE_UNDO_STORAGE_KEY
        );

        if (previousReference !== null) {

            localStorage.removeItem(
                QUICK_PURCHASE_UNDO_STORAGE_KEY
            );

        }

    } catch (error) {

        console.error(
            "Unable to prepare Quick Purchase:",
            error
        );

        alert(
            "Unable to record Quick Purchase. Please try again."
        );

        return null;

    }


    let purchase = null;

    try {

        purchase = recordDailyPurchaseForCategory(
            shortcut.categoryId,
            shortcut.optionId,
            shortcut.price
        );

    } catch (error) {

        console.error(
            "Unable to record Quick Purchase:",
            error
        );

        alert(
            "Unable to record Quick Purchase. Please try again."
        );

    }


    // Restore the previous Undo reference
    // if the new purchase failed.

    if (!purchase) {

        if (previousReference !== null) {

            try {

                localStorage.setItem(
                    QUICK_PURCHASE_UNDO_STORAGE_KEY,
                    previousReference
                );

            } catch (error) {

                console.error(
                    "Unable to restore Undo reference:",
                    error
                );

            }

        }

        return null;

    }


    rememberLastQuickPurchase(purchase);

    showQuickPurchaseConfirmation(purchase);


    console.log(
        "Quick Purchase recorded:",
        purchase
    );

    return purchase;

}

/* ========================================
   QUICK PURCHASE UNDO AVAILABILITY
======================================== */

function updateQuickPurchaseUndoAvailability() {

    const undoButton = document.getElementById(
        "quickPurchaseWheelUndo"
    );

    const purchase = getLastQuickPurchase();

    undoButton.setAttribute(
        "aria-disabled",
        purchase ? "false" : "true"
    );

}

/* ========================================
   QUICK PURCHASE SUCCESS FEEDBACK
======================================== */

let quickPurchaseAnimationTimer = null;

let quickPurchaseConfirmationTimer = null;


function clearQuickPurchaseConfirmation() {

        clearTimeout(quickPurchaseLabelTimer);

    quickPurchaseLabelTimer = null;

    clearTimeout(quickPurchaseAnimationTimer);

    clearTimeout(quickPurchaseConfirmationTimer);

    quickPurchaseAnimationTimer = null;

    quickPurchaseConfirmationTimer = null;


    const button = document.getElementById(
        "quickPurchaseButton"
    );

        button.classList.remove(

    "quickPurchaseSuccess",

    "quickPurchaseConfirmed",

    "quickPurchaseLabelTransition",

    "quickPurchaseUndone",

    "quickPurchaseUndoConfirmed"

);


    button.querySelector(":scope > span")
        .textContent = "Quick Purchase";

}


function showQuickPurchaseConfirmation(purchase) {

    if (!purchase) return;


    // Clear any previous confirmation.

    clearQuickPurchaseConfirmation();

    playHapticFeedback("purchaseSuccess");
    playSoundFeedback("purchaseSuccess");


    const button = document.getElementById(
        "quickPurchaseButton"
    );

    const label = button.querySelector(
        ":scope > span"
    );


    // Display the successfully recorded purchase.

        transitionQuickPurchaseLabel(

        `✓ ${purchase.name} · $${(purchase.price / 100).toFixed(2)}`,

        true

    );


    // Respect animation preferences.

    const animationsAllowed =

        appPreferences.iconAnimations &&

        !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


    if (animationsAllowed) {

        // Allow the animation to restart
        // for consecutive purchases.

        void button.offsetWidth;


        button.classList.add(
            "quickPurchaseSuccess"
        );


        quickPurchaseAnimationTimer = setTimeout(() => {

            button.classList.remove(
                "quickPurchaseSuccess"
            );

            quickPurchaseAnimationTimer = null;

        }, 900);

    }


        quickPurchaseConfirmationTimer = setTimeout(() => {

        transitionQuickPurchaseLabel(
            "Quick Purchase"
        );

        quickPurchaseConfirmationTimer = null;

    }, 2500);

}

let quickPurchaseLabelTimer = null;


function transitionQuickPurchaseLabel(
    text,
    confirmed = false,
    undone = false
) {

    clearTimeout(quickPurchaseLabelTimer);


    const button = document.getElementById(
        "quickPurchaseButton"
    );

    const label = button.querySelector(
        ":scope > span"
    );


    function applyLabel() {

        label.textContent = text;

        button.classList.toggle(
            "quickPurchaseConfirmed",
            confirmed
        );

        button.classList.toggle(
            "quickPurchaseUndoConfirmed",
            undone
        );

        button.classList.remove(
            "quickPurchaseLabelTransition"
        );

        quickPurchaseLabelTimer = null;

    }


    if (
        !appPreferences.iconAnimations ||
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {

        applyLabel();

        return;

    }


    button.classList.add(
        "quickPurchaseLabelTransition"
    );


    quickPurchaseLabelTimer = setTimeout(
        applyLabel,
        150
    );

}

/* ========================================
   QUICK PURCHASE UNDO TRACKING
======================================== */

const QUICK_PURCHASE_UNDO_STORAGE_KEY =
    "lastQuickPurchase";


function rememberLastQuickPurchase(purchase) {

    const reference = {

        purchaseId: purchase.id,

        categoryId: purchase.categoryId,

        dateKey: purchase.dateKey

    };

    try {

        localStorage.setItem(
            QUICK_PURCHASE_UNDO_STORAGE_KEY,
            JSON.stringify(reference)
        );

        return true;

    } catch (error) {

        clearLastQuickPurchase();

        console.error(
            "Unable to save Quick Purchase undo reference:",
            error
        );

        return false;

    }

}


function clearLastQuickPurchase() {

    try {

        localStorage.removeItem(
            QUICK_PURCHASE_UNDO_STORAGE_KEY
        );

    } catch (error) {

        console.error(
            "Unable to clear Quick Purchase undo reference:",
            error
        );

    }

}


function getLastQuickPurchase() {

    try {

        const reference = JSON.parse(
            localStorage.getItem(
                QUICK_PURCHASE_UNDO_STORAGE_KEY
            )
        );

        if (!reference) return null;


        // Undo is only available on the purchase date.

        if (reference.dateKey !== getLocalDateKey()) {

            clearLastQuickPurchase();

            return null;

        }


        // Retrieve the actual spending record.

        const activity = getDailyCategoryActivity(

            reference.categoryId,

            reference.dateKey

        );

        const purchase = activity?.purchases?.find(
            item => item.id === reference.purchaseId
        );


        // The purchase may have already been deleted.

        if (!purchase) {

            clearLastQuickPurchase();

            return null;

        }


        return {

            ...purchase,

            categoryId: reference.categoryId,

            categoryName: activity.categoryName,

            dateKey: reference.dateKey

        };

    } catch (error) {

        clearLastQuickPurchase();

        console.error(
            "Unable to retrieve Quick Purchase undo reference:",
            error
        );

        return null;

    }

}

/* ========================================
   QUICK PURCHASE UNDO SELECTION
======================================== */

let selectedQuickPurchaseUndo = null;


function setQuickPurchaseUndoSelection(purchase) {

    const isNewUndoSelection = Boolean(

    purchase && (

        !selectedQuickPurchaseUndo ||

        selectedQuickPurchaseUndo.id !== purchase.id

    )

);

if (isNewUndoSelection) {

    playHapticFeedback("undoSelection");
    playSoundFeedback("undoSelection");

}

    selectedQuickPurchaseUndo = purchase;

    const undoButton = document.getElementById(
        "quickPurchaseWheelUndo"
    );

    const center = document.querySelector(
        ".quickPurchaseWheelCenter"
    );

    undoButton.classList.toggle(
        "undoSelected",
        Boolean(purchase)
    );

    center.classList.toggle(
        "undoSelection",
        Boolean(purchase)
    );

    if (!purchase) return;


    center.classList.add("hasSelection");


    document.getElementById(
        "quickPurchaseWheelDefault"
    ).hidden = true;


    document.getElementById(
        "quickPurchaseWheelPreview"
    ).hidden = false;


    document.getElementById(
        "quickPurchaseWheelPreviewName"
    ).textContent = purchase.name;


    document.getElementById(
        "quickPurchaseWheelPreviewPrice"
    ).textContent =
        `$${(purchase.price / 100).toFixed(2)}`;


    document.getElementById(
        "quickPurchaseWheelPreviewHint"
    ).textContent = "Release to undo";

}


function getQuickPurchaseUndoAtPointer(event) {

    const undoButton = document.getElementById(
        "quickPurchaseWheelUndo"
    );

    if (
        undoButton.getAttribute("aria-disabled") === "true"
    ) {

        return null;

    }

    const bounds = undoButton.getBoundingClientRect();

    const inside =

        event.clientX >= bounds.left &&

        event.clientX <= bounds.right &&

        event.clientY >= bounds.top &&

        event.clientY <= bounds.bottom;


    if (!inside) return null;


    return getLastQuickPurchase();

}

/* ========================================
   QUICK PURCHASE TRANSACTION REVERSAL
======================================== */

function undoSelectedQuickPurchase(selection) {

    if (!selection) return null;

    checkDailyDateTransition();


    // Revalidate the eligible Undo target.

    const purchase = getLastQuickPurchase();

    if (
        !purchase ||
        purchase.id !== selection.id ||
        purchase.categoryId !== selection.categoryId ||
        purchase.dateKey !== selection.dateKey ||
        purchase.price !== selection.price ||
        purchase.name !== selection.name
    ) {

        alert(
            "This Quick Purchase is no longer available " +
            "to undo. Please try again."
        );

        return null;

    }


    const dateKey = purchase.dateKey;

    const categoryId = purchase.categoryId;

    const activity = getDailyCategoryActivity(
        categoryId,
        dateKey
    );

    if (!activity) return null;


    // Locate the exact transaction.

    const purchaseIndex = activity.purchases.findIndex(
        item => item.id === purchase.id
    );

    if (purchaseIndex === -1) return null;


    // Preserve the original day for rollback.

    const previousDay = JSON.parse(
        JSON.stringify(dailyActivity[dateKey])
    );


    try {

        // Remove only the selected transaction.

        activity.purchases.splice(purchaseIndex, 1);


        // Remove empty activity records.

        if (
            activity.purchases.length === 0 &&
            !activity.noSpend
        ) {

            delete dailyActivity[dateKey][categoryId];

        }


        if (
            Object.keys(dailyActivity[dateKey]).length === 0
        ) {

            delete dailyActivity[dateKey];

        }


        // Persist the updated spending history.

        saveDailyActivity();

    } catch (error) {

        // Restore the original records if saving fails.

        dailyActivity[dateKey] = previousDay;

        console.error(
            "Unable to undo Quick Purchase:",
            error
        );

        alert(
            "Unable to undo this purchase. " +
            "Please try again."
        );

        return null;

    }


    // Prevent repeated Undo attempts.

    clearLastQuickPurchase();


    // Refresh affected displays.

    try {

        updateDailyCategoryScreen();

        renderDailyCategories();

        renderCalendar();

        if (selectedCalendarDate) {

            renderCalendarDayDetails(
                selectedCalendarDate
            );

        }

    } catch (error) {

        console.error(
            "Quick Purchase undone, but display refresh failed:",
            error
        );

    }

    showQuickPurchaseUndoConfirmation(purchase);

    console.log(
        "Quick Purchase successfully undone:",
        purchase
    );


    return purchase;

}

/* ========================================
   QUICK PURCHASE UNDO CONFIRMATION
======================================== */

function showQuickPurchaseUndoConfirmation(purchase) {

    if (!purchase) return;


    clearQuickPurchaseConfirmation();

    playHapticFeedback("undoSuccess");
    playSoundFeedback("undoSuccess");


    const button = document.getElementById(
        "quickPurchaseButton"
    );


    transitionQuickPurchaseLabel(

        `↶ Undone: ${purchase.name} · ` +
        `$${(purchase.price / 100).toFixed(2)}`,

        false,

        true

    );


    const animationsAllowed =

        appPreferences.iconAnimations &&

        !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


    if (animationsAllowed) {

        void button.offsetWidth;


        button.classList.add(
            "quickPurchaseUndone"
        );


        quickPurchaseAnimationTimer = setTimeout(() => {

            button.classList.remove(
                "quickPurchaseUndone"
            );

            quickPurchaseAnimationTimer = null;

        }, 900);

    }


    quickPurchaseConfirmationTimer = setTimeout(() => {

        transitionQuickPurchaseLabel(
            "Quick Purchase"
        );

        quickPurchaseConfirmationTimer = null;

    }, 2500);

}

/* ========================================
   HAPTIC FEEDBACK ENGINE
======================================== */

const HAPTIC_PATTERNS = Object.freeze({

    wheelOpen: 25,

    purchaseSelection: 10,

    undoSelection: 20,

    purchaseSuccess: [25, 45, 25],

    undoSuccess: [40, 35, 20]

});


function supportsHapticFeedback() {

    return typeof navigator.vibrate === "function";

}


function playHapticFeedback(type) {

    if (!appPreferences.hapticFeedback) {

        return false;

    }


    if (!supportsHapticFeedback()) {

        return false;

    }


    if (document.hidden) {

        return false;

    }


    if (
        !Object.prototype.hasOwnProperty.call(
            HAPTIC_PATTERNS,
            type
        )
    ) {

        return false;

    }


    try {

        return navigator.vibrate(
            HAPTIC_PATTERNS[type]
        );

    } catch (error) {

        return false;

    }

}

/* ========================================
   HAPTIC FEEDBACK PREFERENCE
======================================== */

function changeHapticFeedback(enabled) {

    const saved = updateAppPreference(
        "hapticFeedback",
        enabled
    );


    syncSettingsControls();


    if (!saved) {

        alert("Unable to save your preference.");

        return;

    }


    if (enabled) {

        playHapticFeedback("wheelOpen");

    } else if (supportsHapticFeedback()) {

        try {

            navigator.vibrate(0);

        } catch (error) {

            // Vibration cancellation is optional.

        }

    }

}

function changeSoundFeedback(enabled) {

    const saved = updateAppPreference(
        "soundFeedback",
        enabled
    );

    syncSettingsControls();

    if (!saved) {

        alert("Unable to save your preference.");

        return;

    }

    if (enabled) {

        unlockSoundFeedback().then(ready => {

            if (ready) {

                playSoundFeedback("wheelOpen");

            }

        });

    }

}

function updateHapticCompatibilityNote() {

    document.getElementById(
        "hapticCompatibilityNote"
    ).hidden = supportsHapticFeedback();

}

/* ========================================
   SOUND FEEDBACK ENGINE
======================================== */

let feedbackAudioContext = null;

const SOUND_PATTERNS = Object.freeze({

    wheelOpen: [
        [0, 480, 0.045, 0.12]
    ],

    purchaseSelection: [
        [0, 850, 0.025, 0.08]
    ],

    undoSelection: [
        [0, 320, 0.035, 0.10]
    ],

    purchaseSuccess: [
        [0, 650, 0.055, 0.12],
        [0.065, 1000, 0.065, 0.10]
    ],

    undoSuccess: [
        [0, 550, 0.055, 0.10],
        [0.065, 280, 0.075, 0.10]
    ]

});


async function unlockSoundFeedback() {

    if (!appPreferences.soundFeedback) {
        return false;
    }

    try {

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) {
            return false;
        }

        if (
            !feedbackAudioContext ||
            feedbackAudioContext.state === "closed"
        ) {

            feedbackAudioContext =
                new AudioContextClass();

        }

        if (feedbackAudioContext.state !== "running") {

            await feedbackAudioContext.resume();

        }

        return feedbackAudioContext.state === "running";

    } catch (error) {

        return false;

    }

}


function playSoundFeedback(type) {

    if (
        !appPreferences.soundFeedback ||
        document.hidden ||
        !feedbackAudioContext ||
        feedbackAudioContext.state !== "running"
    ) {

        return false;

    }

    const pattern = SOUND_PATTERNS[type];

    if (!pattern) return false;

    try {

        const context = feedbackAudioContext;

        const startTime = context.currentTime + 0.005;

        pattern.forEach(
            ([delay, frequency, duration, volume]) => {

                const oscillator =
                    context.createOscillator();

                const gain = context.createGain();

                const start = startTime + delay;

                const end = start + duration;

                oscillator.type = "triangle";
                oscillator.frequency.value = frequency;

                gain.gain.setValueAtTime(0.001, start);

                gain.gain.linearRampToValueAtTime(
                    volume,
                    start + 0.003
                );

                gain.gain.exponentialRampToValueAtTime(
                    0.001,
                    end
                );

                oscillator.connect(gain);
                gain.connect(context.destination);

                oscillator.onended = () => {

                    oscillator.disconnect();
                    gain.disconnect();

                };

                oscillator.start(start);
                oscillator.stop(end);

            }
        );

        return true;

    } catch (error) {

        return false;

    }

}

document.addEventListener(
    "pointerdown",
    unlockSoundFeedback,
    { passive: true, capture: true }
);

document.addEventListener(
    "touchend",
    unlockSoundFeedback,
    { passive: true, capture: true }
);

document.addEventListener(
    "click",
    unlockSoundFeedback,
    { capture: true }
);

/* ========================================
   QUICK PURCHASE WHEEL ANIMATION
======================================== */

let quickPurchaseWheelAnimationTimer = null;


function clearQuickPurchaseWheelAnimation() {

    clearTimeout(
        quickPurchaseWheelAnimationTimer
    );

    quickPurchaseWheelAnimationTimer = null;


    const overlay = document.getElementById(
        "quickPurchaseWheelOverlay"
    );

    overlay.classList.remove(

    "wheelOpening",

    "wheelClosing"

);

}


function playQuickPurchaseWheelOpening() {

    clearQuickPurchaseWheelAnimation();


    if (
        !appPreferences.iconAnimations ||
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {

        return;

    }


    const overlay = document.getElementById(
        "quickPurchaseWheelOverlay"
    );


    void overlay.offsetWidth;


    overlay.classList.add("wheelOpening");


    quickPurchaseWheelAnimationTimer = setTimeout(() => {

        clearQuickPurchaseWheelAnimation();

    }, 240);

}

function playQuickPurchaseWheelClosing() {

    const overlay = document.getElementById(
        "quickPurchaseWheelOverlay"
    );


    if (overlay.hidden) return;


    if (overlay.classList.contains("wheelClosing")) {

        return;

    }


    const wasOpening =
        overlay.classList.contains("wheelOpening");


    clearQuickPurchaseWheelAnimation();


    const animationsAllowed =

        appPreferences.iconAnimations &&

        !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


    if (
        !animationsAllowed ||
        wasOpening ||
        document.hidden
    ) {

        overlay.hidden = true;

        return;

    }


    void overlay.offsetWidth;


    overlay.classList.add("wheelClosing");


    quickPurchaseWheelAnimationTimer = setTimeout(() => {

        overlay.hidden = true;

        clearQuickPurchaseWheelAnimation();

    }, 180);

}

updateHapticCompatibilityNote();

/* ========================================
   QUICK PURCHASE WHEEL SELECTION
======================================== */

let selectedQuickPurchase = null;

const QUICK_PURCHASE_SELECTION_MOVEMENT = 16;


initializeQuickPurchaseGestures();


/* Quick Purchase Initialization */

loadQuickPurchases();

saveQuickPurchases(getQuickPurchases());


/* Initialization */

applyIconAnimationPreference();


/* Initialization */

updateSeasonalEffects();

setInterval(updateSeasonalEffects, 1000);

document.addEventListener(
    "visibilitychange",
    updateSeasonalEffects
);

window.addEventListener(
    "pageshow",
    updateSeasonalEffects
);

window.addEventListener(
    "focus",
    updateSeasonalEffects
);

window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).addEventListener(
    "change",
    updateSeasonalEffects
);




/* ========================================
   ONE TIME PURCHASES - INITIALIZATION
======================================== */

processOTPMonthlyTransition();

refreshOTPDisplays();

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


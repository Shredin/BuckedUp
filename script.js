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

updateDisplay();
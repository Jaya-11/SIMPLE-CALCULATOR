const display = document.getElementById("display");
const history = document.getElementById("history");
const keypad = document.querySelector(".keypad");

let currentInput = "0";
let previousInput = null;
let operator = null;
let resetNext = false;

function updateDisplay() {
  display.textContent = currentInput;

  if (previousInput !== null && operator !== null) {
    history.textContent = `${previousInput} ${operator}`;
    return;
  }

  history.textContent = previousInput !== null ? previousInput : "0";
}

function clearAll() {
  currentInput = "0";
  previousInput = null;
  operator = null;
  resetNext = false;
  updateDisplay();
}

function appendNumber(value) {
  if (resetNext) {
    currentInput = value;
    resetNext = false;
    return;
  }

  currentInput = currentInput === "0" ? value : currentInput + value;
}

function appendDecimal() {
  if (resetNext) {
    currentInput = "0.";
    resetNext = false;
    return;
  }

  if (!currentInput.includes(".")) {
    currentInput += ".";
  }
}

function chooseOperator(nextOperator) {
  if (previousInput === null) {
    previousInput = currentInput;
  } else if (operator && !resetNext) {
    currentInput = String(calculate(previousInput, currentInput, operator));
    previousInput = currentInput;
  }

  operator = nextOperator;
  resetNext = true;
}

function calculate(firstValue, secondValue, selectedOperator) {
  const first = Number(firstValue);
  const second = Number(secondValue);

  switch (selectedOperator) {
    case "+":
      return roundResult(first + second);
    case "-":
      return roundResult(first - second);
    case "*":
      return roundResult(first * second);
    case "/":
      return second === 0 ? "Error" : roundResult(first / second);
    case "%":
      return second === 0 ? "Error" : roundResult(first % second);
    default:
      return second;
  }
}

function roundResult(value) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(10)));
}

function equals() {
  if (previousInput === null || operator === null) {
    return;
  }

  const result = calculate(previousInput, currentInput, operator);
  currentInput = String(result);
  previousInput = null;
  operator = null;
  resetNext = true;
}

function deleteLast() {
  if (resetNext) {
    currentInput = "0";
    resetNext = false;
    return;
  }

  currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
}

function handleInput(value) {
  if (/^[0-9]$/.test(value)) {
    appendNumber(value);
  } else if (value === ".") {
    appendDecimal();
  } else if (["+", "-", "*", "/", "%"].includes(value)) {
    chooseOperator(value);
  } else if (value === "=") {
    equals();
  }

  updateDisplay();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const { action, value } = button.dataset;

  if (action === "clear") {
    clearAll();
    return;
  }

  if (action === "delete") {
    deleteLast();
    updateDisplay();
    return;
  }

  if (action === "equals") {
    equals();
    updateDisplay();
    return;
  }

  if (value) {
    handleInput(value);
  }
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key) || [".", "+", "-", "*", "/", "%", "="].includes(key)) {
    event.preventDefault();
    handleInput(key === "Enter" ? "=" : key);
    return;
  }

  if (key === "Enter") {
    event.preventDefault();
    handleInput("=");
    return;
  }

  if (key === "Backspace") {
    event.preventDefault();
    deleteLast();
    updateDisplay();
    return;
  }

  if (key === "Escape") {
    clearAll();
  }
});

updateDisplay();

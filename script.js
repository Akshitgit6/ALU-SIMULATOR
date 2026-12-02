const $ = id => document.getElementById(id);
let selectedOperation = "ADD";
const operationNames = {
    ADD: "Addition",
    SUB: "Subtraction",
    INC: "Increment",
    DEC: "Decrement",
    AND: "Logical AND",
    OR: "Logical OR",
    XOR: "Logical XOR",
    NOT: "Logical NOT",
    NAND: "Logical NAND",
    NOR: "Logical NOR"
};
function toBinary(value) {
    return (value & 255).toString(2).padStart(8, "0");
}
function isValid(value) {
    return value !== "" &&
        Number.isInteger(Number(value)) &&
        Number(value) >= 0 &&
        Number(value) <= 255;
}
// Update binary inputs
function updateBinaryInputs() {
    const a = $("a").value;
    const b = $("b").value;
    $("abin").textContent = isValid(a)
        ? toBinary(Number(a)) : "Enter 0-255";
    $("bbin").textContent = isValid(b)
        ? toBinary(Number(b)) : "Enter 0-255";
}
$("a").addEventListener("input", updateBinaryInputs);
$("b").addEventListener("input", updateBinaryInputs);
// Select operation
document.querySelectorAll(".op").forEach(button => {
    button.addEventListener("click", function() {
        selectedOperation = this.dataset.op;
        document.querySelectorAll(".op").forEach(btn => {
            btn.classList.remove("active");
        });
        this.classList.add("active");
        $("error").textContent = "";
    });
});
// Main ALU calculation
function calculateALU() {
    $("error").textContent = "";
    const aValue = $("a").value;
    const bValue = $("b").value;
    if (!isValid(aValue)) {
        $("error").textContent =
            "Input A must be an integer between 0 and 255.";
        return;
    }
    const a = Number(aValue);
    let b = 0;
    const unary = ["INC", "DEC", "NOT"].includes(selectedOperation);
    if (!unary) {
        if (!isValid(bValue)) {
            $("error").textContent =
                "Input B must be an integer between 0 and 255.";
            return;
        }
        b = Number(bValue);
    } else if (bValue !== "" && !isValid(bValue)) {
        $("error").textContent =
            "Input B must be an integer between 0 and 255.";
        return;
    }
    let raw = 0;
    let carry = 0;
    let borrow = 0;
    let overflow = 0;
    let formula = "";
    switch (selectedOperation) {
        case "ADD":
            raw = a + b;
            carry = raw > 255 ? 1 : 0;
            formula = `${a} + ${b} = ${raw}`;
            break;
        case "SUB":
            raw = a - b;
            borrow = a < b ? 1 : 0;
            formula = `${a} - ${b} = ${raw}`;
            break;
        case "INC":
            raw = a + 1;
            carry = raw > 255 ? 1 : 0;
            formula = `${a} + 1 = ${raw}`;
            break;
        case "DEC":
            raw = a - 1;
            borrow = a === 0 ? 1 : 0;
            formula = `${a} - 1 = ${raw}`;
            break;
        case "AND":
            raw = a & b;
            formula = `${toBinary(a)} AND ${toBinary(b)}`;
            break;
        case "OR":
            raw = a | b;
            formula = `${toBinary(a)} OR ${toBinary(b)}`;
            break;
        case "XOR":
            raw = a ^ b;
            formula = `${toBinary(a)} XOR ${toBinary(b)}`;
            break;
        case "NOT":
            raw = (~a) & 255;
            formula = `NOT ${toBinary(a)}`;
            break;
        case "NAND":
            raw = (~(a & b)) & 255;
            formula = `NOT (${toBinary(a)} AND ${toBinary(b)})`;
            break;
        case "NOR":
            raw = (~(a | b)) & 255;
            formula = `NOT (${toBinary(a)} OR ${toBinary(b)})`;
            break;
    }
    const result = raw & 255;
    // Signed 8-bit overflow detection
    const signedA = a >= 128 ? a - 256 : a;
    const signedB = b >= 128 ? b - 256 : b;
    const signedResult = result >= 128 ? result - 256 : result;
    if (selectedOperation === "ADD") {
        overflow = (signedA + signedB > 127 ||
                    signedA + signedB < -128) ? 1 : 0;
    }
    if (selectedOperation === "SUB") {
        overflow = (signedA - signedB > 127 ||
                    signedA - signedB < -128) ? 1 : 0;
    }
    if (selectedOperation === "INC") {
        overflow = signedA === 127 ? 1 : 0;
    }
    if (selectedOperation === "DEC") {
        overflow = signedA === -128 ? 1 : 0;
    }
    const zero = result === 0 ? 1 : 0;
    const sign = (result & 128) ? 1 : 0;
    // Display output
    $("decimal").textContent = result;
    $("binary").textContent = toBinary(result);
    $("operationName").textContent =
        selectedOperation + " - " +
        operationNames[selectedOperation];
    // Display flags
    $("carry").textContent = carry;
    $("borrow").textContent = borrow;
    $("zero").textContent = zero;
    $("sign").textContent = sign;
    $("overflow").textContent = overflow;
    // Step-by-step execution
    const steps = [
        `Input A loaded: ${a} (${toBinary(a)})`,
        `Input B: ${unary ? "Not required for this operation" :
            b + " (" + toBinary(b) + ")"}`,
        `Control unit selects ${selectedOperation}.`,
        `ALU performs: ${formula}.`,
        `Final 8-bit output: ${result} (${toBinary(result)})`,
        `Flags: Carry=${carry}, Borrow=${borrow}, Zero=${zero}, Sign=${sign}, Overflow=${overflow}`
    ];
    $("steps").innerHTML = "";
    steps.forEach(step => {
        const li = document.createElement("li");
        li.textContent = step;
        $("steps").appendChild(li);
    });
    // Operation history
    const historyItem = document.createElement("div");
    historyItem.className = "history-item";
    const left = document.createElement("span");
    const right = document.createElement("span");
    left.textContent = selectedOperation + " | " + formula;
    right.textContent = result + " (" + toBinary(result) + ")";
    historyItem.append(left, right);
    $("history").prepend(historyItem);
    while ($("history").children.length > 10) {
        $("history").lastElementChild.remove();
    }
}
// Reset function
function resetALU() {
    $("a").value = "";
    $("b").value = "";
    selectedOperation = "ADD";
    document.querySelectorAll(".op").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.op === "ADD"
        );
    });
    $("decimal").textContent = "--";
    $("binary").textContent = "--------";
    $("operationName").textContent = "No operation";
    ["carry", "borrow", "zero", "sign", "overflow"]
        .forEach(id => $(id).textContent = "0");
    $("steps").innerHTML =
        "<li>Enter inputs and select an operation to begin.</li>";
    $("error").textContent = "";
    $("history").innerHTML = "";
    updateBinaryInputs();
}
// Button events
$("calculate").addEventListener("click", calculateALU);
$("reset").addEventListener("click", resetALU);
// Initial demonstration
updateBinaryInputs();
calculateALU();
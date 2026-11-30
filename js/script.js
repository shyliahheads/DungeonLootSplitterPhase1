
// The shared loot array is the single source of truth for collected items.
let loot = [];

// Get each existing HTML element by its ID.
const partySizeInput = document.getElementById("partySize");
const partyMessage = document.getElementById("partyMessage");

const lootNameInput = document.getElementById("lootName");
const lootValueInput = document.getElementById("lootValue");
const lootQuantityInput = document.getElementById("lootQuantity");
const addLootButton = document.getElementById("addLoot");
const messageDisplay = document.getElementById("message");

const noLootMessage = document.getElementById("noLootMessage");
const lootTable = document.getElementById("lootTable");
const lootRows = document.getElementById("lootRows");
const totalValueDisplay = document.getElementById("totalValue");

const splitLootButton = document.getElementById("splitLoot");
const splitTotalDisplay = document.getElementById("splitTotal");
const lootPerMemberDisplay = document.getElementById("lootPerMember");
const splitMessage = document.getElementById("splitMessage");

// Add a validated item to the shared array, then refresh the interface.
function addLoot() {
    const name = lootNameInput.value.trim();
    const valueText = lootValueInput.value;
    const quantityText = lootQuantityInput.value;
    const value = Number(valueText);
    const quantity = Number(quantityText);

    // Validate all fields before changing the application's state.
    if (name === "") {
        messageDisplay.textContent = "Please enter a loot name.";
        lootNameInput.focus();
        return;
    }

    if (valueText === "" || !Number.isFinite(value) || value < 0) {
        messageDisplay.textContent = "Enter a valid loot value of zero or greater.";
        lootValueInput.focus();
        return;
    }

    if (quantityText === "" || !Number.isInteger(quantity) || quantity < 1) {
        messageDisplay.textContent = "Enter a whole-number quantity of at least 1.";
        lootQuantityInput.focus();
        return;
    }

    // Store related item information together in one plain object literal.
    const newLoot = {
        name: name,
        value: value,
        quantity: quantity
    };

    loot.push(newLoot);

    // Clear the form after a successful addition.
    lootNameInput.value = "";
    lootValueInput.value = "";
    lootQuantityInput.value = "";
    messageDisplay.textContent = "Loot added successfully.";

    updateUI();
    lootNameInput.focus();
}

// Remove the selected item from the array and rebuild the interface.
function removeLoot(index) {
    loot.splice(index, 1);
    messageDisplay.textContent = "Loot item removed.";
    updateUI();
}

// Read the current state, calculate values, render rows, and control visibility.
function updateUI() {
    let total = 0;

    // Calculate the total currency value using value multiplied by quantity.
    for (let i = 0; i < loot.length; i++) {
        total += loot[i].value * loot[i].quantity;
    }

    // Clear the previous rows so the table is rebuilt from the array.
    lootRows.textContent = "";

    // Decide whether the empty-state message or the table should appear.
    if (loot.length === 0) {
        noLootMessage.classList.remove("hidden");
        lootTable.classList.add("hidden");
        totalValueDisplay.classList.add("hidden");
        splitTotalDisplay.classList.add("hidden");
        lootPerMemberDisplay.classList.add("hidden");
        splitLootButton.disabled = true;
        splitMessage.textContent = "";
    } else {
        noLootMessage.classList.add("hidden");
        lootTable.classList.remove("hidden");
        totalValueDisplay.classList.remove("hidden");

        // Render each current item and attach its own Remove button.
        for (let i = 0; i < loot.length; i++) {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = loot[i].name;

            const valueCell = document.createElement("td");
            valueCell.textContent = "$" + loot[i].value.toFixed(2);

            const quantityCell = document.createElement("td");
            quantityCell.textContent = loot[i].quantity;

            const actionCell = document.createElement("td");
            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = "Remove";
            removeButton.setAttribute("aria-label", "Remove " + loot[i].name);

            // Capture this row's index so the correct item is removed.
            removeButton.addEventListener("click", function () {
                removeLoot(i);
            });

            actionCell.appendChild(removeButton);
            row.appendChild(nameCell);
            row.appendChild(valueCell);
            row.appendChild(quantityCell);
            row.appendChild(actionCell);
            lootRows.appendChild(row);
        }

        // The running total depends only on the loot array.
        totalValueDisplay.textContent = "Total Loot: $" + total.toFixed(2);

        // Validate party size before showing a per-member result.
        const partySizeText = partySizeInput.value;
        const partySize = Number(partySizeText);

        const validPartySize =
            partySizeText !== "" &&
            Number.isInteger(partySize) &&
            partySize >= 1;

        if (validPartySize) {
            const share = total / partySize;

            splitTotalDisplay.textContent = "Total Loot: $" + total.toFixed(2);

            lootPerMemberDisplay.textContent =
                "Loot Per Party Member: $" + share.toFixed(2);

            splitTotalDisplay.classList.remove("hidden");
            lootPerMemberDisplay.classList.remove("hidden");

            splitLootButton.disabled = false;
            partyMessage.textContent = "";

            splitMessage.textContent =
                "The current total is divided evenly among " +
                partySize + " party member(s).";

        } else {
            // Keep the Loot List total visible, but hide invalid split results.
            splitTotalDisplay.classList.add("hidden");
            lootPerMemberDisplay.classList.add("hidden");

            splitLootButton.disabled = true;
            splitMessage.textContent = "";

            if (partySizeText === "") {
                partyMessage.textContent = "";
            } else {
                partyMessage.textContent =
                    "Enter a whole number of party members (1 or greater).";
            }
        }
    }

    // With no loot, the split action must remain unavailable.
    if (loot.length === 0) {
        partyMessage.textContent = "";
    }
}

// Register all application events in this external JavaScript file.
addLootButton.addEventListener("click", addLoot);

// Party-size changes immediately recalculate and refresh the interface.
partySizeInput.addEventListener("input", updateUI);

// The Split Loot button now calls updateUI(), not a separate split function.
splitLootButton.addEventListener("click", updateUI);

// Render the initial empty state when the page first loads.
updateUI();

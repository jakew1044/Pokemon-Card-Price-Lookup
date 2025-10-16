// Constants for fees and shipping
const CONSTANT_FEE = 0.30; // $0.30 constant fee
const PERCENTAGE_FEE = 0.1275; // 12.75% fee
const SHIPPING_OVER_50 = 4.87; // Shipping for cards $50 or more
const SHIPPING_UNDER_50 = 0.90; // Shipping for cards under $50

// Local image file for the back of a Pokémon card
const POKEMON_CARD_BACK = "pokemon_card_back.png"; // Ensure this file is in your extension folder

// Load saved prices when the popup opens
document.addEventListener('DOMContentLoaded', loadSavedPrices);

// Lookup price button
document.getElementById('lookupButton').addEventListener('click', () => {
  const cardName = document.getElementById('cardName').value;
  if (!cardName) {
    alert('Please enter a Pokémon card name.');
    return;
  }

  // Send a message to the background script to open TCGPlayer
  chrome.runtime.sendMessage({ action: "openTCGPlayer", cardName });
});

// Save price button
document.getElementById('saveButton').addEventListener('click', () => {
  const cardName = document.getElementById('cardName').value;
  const cardPrice = document.getElementById('cardPrice').value;

  if (!cardName || !cardPrice) {
    alert('Please enter both the card name and price.');
    return;
  }

  if (isNaN(cardPrice)) {
    alert('Please enter a valid price (numbers only).');
    return;
  }

  // Save the card and price
  saveCardPrice(cardName, cardPrice);
});

// Clear entries button
document.getElementById('clearButton').addEventListener('click', () => {
  // Clear saved cards
  chrome.storage.local.set({ savedCards: [] }, () => {
    loadSavedPrices(); // Refresh the list
  });

  // Clear collection cost input
  document.getElementById('collectionCost').value = '';

  // Reset state selection
  document.getElementById('stateTax').selectedIndex = 0;

  // Clear final profit result
  document.getElementById('finalProfitResult').textContent = 'Final Profit: $0.00';
});

// Export to CSV button
document.getElementById('exportButton').addEventListener('click', () => {
  chrome.storage.local.get({ savedCards: [] }, (data) => {
    const savedCards = data.savedCards;
    if (savedCards.length === 0) {
      alert('No cards to export.');
      return;
    }

    // Convert data to CSV format
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Card Name,Price,Net Profit\n"
      + savedCards.map((card) => `${card.cardName},${card.price},${calculateNetProfit(card.price)}`).join("\n");

    // Create a download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'pokemon_card_prices.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
});

// Function to calculate net profit
function calculateNetProfit(price) {
  const shipping = price >= 50 ? SHIPPING_OVER_50 : SHIPPING_UNDER_50;
  const fees = CONSTANT_FEE + (price * PERCENTAGE_FEE);
  const netProfit = price - fees - shipping;
  return netProfit.toFixed(2);
}

// Function to format card names (capitalize first letter of each word)
function formatCardName(cardName) {
  return cardName
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// Function to save card and price
function saveCardPrice(cardName, price) {
  const formattedCardName = formatCardName(cardName); // Format the card name

  chrome.storage.local.get({ savedCards: [] }, (data) => {
    const savedCards = data.savedCards;
    const existingCardIndex = savedCards.findIndex((card) => card.cardName === formattedCardName);

    if (existingCardIndex !== -1) {
      // Update the price if the card already exists
      savedCards[existingCardIndex].price = parseFloat(price);
    } else {
      // Add a new card if it doesn't exist
      savedCards.push({ cardName: formattedCardName, price: parseFloat(price) });
    }

    chrome.storage.local.set({ savedCards }, () => {
      loadSavedPrices(); // Refresh the list
      document.getElementById('cardName').value = ''; // Clear input fields
      document.getElementById('cardPrice').value = '';
    });
  });
}

// Function to load saved prices and calculate totals
function loadSavedPrices() {
  chrome.storage.local.get({ savedCards: [] }, (data) => {
    const savedPricesList = document.getElementById('savedPricesList');
    const netProfitList = document.getElementById('netProfitList');
    savedPricesList.innerHTML = ''; // Clear the list
    netProfitList.innerHTML = ''; // Clear the net profit list

    let total = 0;
    let totalNetProfit = 0;

    data.savedCards.forEach((card, index) => {
      const li = document.createElement('li');
      li.className = 'card-item';

      // Add Pokémon card back image
      const img = document.createElement('img');
      img.src = POKEMON_CARD_BACK;
      img.alt = "Pokémon Card Back";
      img.style.width = '30px'; // Smaller size to fit nicely
      img.style.height = '30px'; // Smaller size to fit nicely
      li.appendChild(img);

      // Card name and price
      const cardText = document.createElement('span');
      cardText.textContent = `${card.cardName}: $${card.price.toFixed(2)}`;
      li.appendChild(cardText);

      // Edit button
      const editButton = document.createElement('button');
      editButton.textContent = 'Edit';
      editButton.addEventListener('click', () => editCard(index));
      li.appendChild(editButton);

      // Delete button
      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'Delete';
      deleteButton.addEventListener('click', () => deleteCard(index));
      li.appendChild(deleteButton);

      savedPricesList.appendChild(li);

      // Calculate net profit
      const netProfit = calculateNetProfit(card.price);
      totalNetProfit += parseFloat(netProfit);

      // Add net profit to the net profit list
      const netProfitLi = document.createElement('li');
      netProfitLi.textContent = `${card.cardName}: $${netProfit}`;
      netProfitList.appendChild(netProfitLi);

      total += card.price;
    });

    // Display the total and total net profit
    document.getElementById('total').textContent = `Total: $${total.toFixed(2)}`;
    document.getElementById('netProfitTotal').textContent = `Total Net Profit: $${totalNetProfit.toFixed(2)}`;
  });
}

// Function to edit a card
function editCard(index) {
  chrome.storage.local.get({ savedCards: [] }, (data) => {
    const card = data.savedCards[index];
    document.getElementById('cardName').value = card.cardName;
    document.getElementById('cardPrice').value = card.price;

    // Remove the card from the list
    data.savedCards.splice(index, 1);
    chrome.storage.local.set({ savedCards: data.savedCards }, () => {
      loadSavedPrices(); // Refresh the list
    });
  });
}

// Function to delete a card
function deleteCard(index) {
  chrome.storage.local.get({ savedCards: [] }, (data) => {
    data.savedCards.splice(index, 1);
    chrome.storage.local.set({ savedCards: data.savedCards }, () => {
      loadSavedPrices(); // Refresh the list
    });
  });
}

// Calculate final profit button
document.getElementById('calculateFinalProfit').addEventListener('click', () => {
  const collectionCost = parseFloat(document.getElementById('collectionCost').value);
  const stateTaxRate = parseFloat(document.getElementById('stateTax').value);

  if (isNaN(collectionCost) || collectionCost <= 0) {
    alert('Please enter a valid collection cost.');
    return;
  }

  if (isNaN(stateTaxRate) || stateTaxRate < 0) {
    alert('Please select a valid state.');
    return;
  }

  // Calculate total cost with tax
  const totalCost = collectionCost * (1 + stateTaxRate);

  // Get total net profit
  const totalNetProfit = parseFloat(document.getElementById('netProfitTotal').textContent.replace('Total Net Profit: $', ''));

  // Calculate final profit
  const finalProfit = totalNetProfit - totalCost;

  // Display final profit
  document.getElementById('finalProfitResult').textContent = `Final Profit: $${finalProfit.toFixed(2)}`;
});
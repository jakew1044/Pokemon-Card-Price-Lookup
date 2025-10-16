chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "getCardName") {
      const cardName = document.getElementById('cardName').value;
      sendResponse(cardName);
    } else if (request.action === "scrapePrice") {
      const priceElement = document.querySelector('.price-point--data');
      const price = priceElement ? priceElement.innerText.trim() : 'N/A';
      sendResponse(price);
    }
  });
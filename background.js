// Open TCGPlayer in a smaller window
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "openTCGPlayer") {
      const cardName = request.cardName;
      const url = `https://www.tcgplayer.com/search/all/product?q=${encodeURIComponent(cardName)}`;
  
      chrome.windows.create({
        url,
        type: "popup",
        width: 800,
        height: 600
      });
    }
  });
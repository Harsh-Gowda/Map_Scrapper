document.getElementById('inject-btn').addEventListener('click', async () => {
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.url.includes("google.com/maps")) {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: () => {
                if (window.injectFloatingButtons) {
                    window.injectFloatingButtons();
                    const container = document.getElementById('gmaps-scraper-container');
                    if (container) {
                        container.style.display = 'flex';
                    }
                } else {
                    alert("Content script not loaded properly. Try reloading the page!");
                }
            }
        });
    } else {
        alert("Please navigate to Google Maps first.");
    }
});

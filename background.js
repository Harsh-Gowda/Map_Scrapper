// Scan website for emails in the background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "scan_website" && request.url) {
        fetch(request.url)
            .then(res => res.text())
            .then(text => {
                const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
                const found = text.match(emailRegex) || [];
                // Filter unique and basic extensions
                const uniqueEmails = [...new Set(found)].filter(e => 
                    !e.endsWith('.png') && !e.endsWith('.jpg') && !e.endsWith('.webp') && 
                    !e.endsWith('.css') && !e.endsWith('.js') && !e.startsWith('sentry') && !e.endsWith('.gif')
                );
                sendResponse({ emails: uniqueEmails });
            })
            .catch(err => {
                console.error("Fetch failed for " + request.url + ":", err);
                sendResponse({ emails: [] });
            });
        return true; // Keep message channel open for async response
    }
});

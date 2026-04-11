// Inject floating UI and Logic
function injectFloatingButtons() {
    if (document.getElementById('gmaps-scraper-container')) return;

    // Create the main panel
    const container = document.createElement('div');
    container.id = 'gmaps-scraper-container';
    container.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 80px;
        z-index: 999999;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.25);
        display: flex;
        flex-direction: column;
        font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        width: 380px;
        max-height: 500px;
        overflow: hidden;
        border: 1px solid #e0e0e0;
        transition: all 0.3s ease;
    `;

    // Header
    const header = document.createElement('div');
    header.style.cssText = `
        background: #1a73e8;
        color: white;
        padding: 16px;
        font-size: 16px;
        font-weight: 600;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #1557b0;
    `;
    
    const title = document.createElement('span');
    title.innerText = '🗺️ GMap Lead Extractor';
    
    const minimizeBtn = document.createElement('button');
    minimizeBtn.innerHTML = '&#8722;'; // Minus symbol
    minimizeBtn.style.cssText = `
        background: transparent;
        border: none;
        color: white;
        font-size: 20px;
        cursor: pointer;
        padding: 0 5px;
    `;
    
    header.appendChild(title);
    header.appendChild(minimizeBtn);

    // Body content
    const body = document.createElement('div');
    body.style.cssText = `
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 15px;
        background: #f8f9fa;
        overflow-y: auto;
        flex: 1;
    `;

    // Controls row
    const controls = document.createElement('div');
    controls.style.cssText = `
        display: flex;
        justify-content: space-between;
        gap: 10px;
    `;

    const startBtn = document.createElement('button');
    startBtn.innerText = 'Start Scraping';
    startBtn.style.cssText = `
        flex: 1;
        padding: 10px;
        background: #1a73e8;
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 600;
        font-size: 14px;
        transition: background 0.2s;
    `;
    startBtn.onmouseover = () => startBtn.style.background = '#1557b0';
    startBtn.onmouseout = () => startBtn.style.background = '#1a73e8';

    const stopBtn = document.createElement('button');
    stopBtn.innerText = 'Stop';
    stopBtn.disabled = true;
    stopBtn.style.cssText = `
        flex: 0.5;
        padding: 10px;
        background: #e0e0e0;
        color: #666;
        border: none;
        border-radius: 6px;
        cursor: not-allowed;
        font-weight: 600;
        font-size: 14px;
        transition: all 0.2s;
    `;

    controls.appendChild(startBtn);
    controls.appendChild(stopBtn);

    // Status Area
    const statusContainer = document.createElement('div');
    statusContainer.style.cssText = `
        background: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
    `;

    const statusText = document.createElement('div');
    statusText.id = 'gmaps-scraper-status';
    statusText.style.cssText = 'font-size: 13px; color: #5f6368; font-weight: 500; text-align: center;';
    statusText.innerText = 'Ready to extract leads.';
    
    const countDisplay = document.createElement('div');
    countDisplay.style.cssText = 'font-size: 24px; color: #1a73e8; font-weight: 700;';
    countDisplay.innerText = '0';

    statusContainer.appendChild(statusText);
    statusContainer.appendChild(countDisplay);

    // Live Feed Area
    const feedLabel = document.createElement('div');
    feedLabel.innerText = 'Recent Extractions:';
    feedLabel.style.cssText = 'font-size: 13px; color: #5f6368; font-weight: 600; margin-top: 5px;';

    const liveFeed = document.createElement('div');
    liveFeed.style.cssText = `
        background: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        padding: 10px;
        height: 120px;
        overflow-y: auto;
        font-size: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
    `;
    
    const feedEmpty = document.createElement('div');
    feedEmpty.innerText = 'No data extracted yet.';
    feedEmpty.style.cssText = 'color: #9aa0a6; text-align: center; margin-top: 40px; font-style: italic;';
    liveFeed.appendChild(feedEmpty);

    // Export Button
    const downloadBtn = document.createElement('button');
    downloadBtn.innerText = 'Export to CSV';
    downloadBtn.style.cssText = `
        padding: 12px;
        background: #34a853;
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        display: none;
        font-weight: bold;
        font-size: 14px;
        width: 100%;
        margin-top: 5px;
        transition: background 0.2s;
        box-shadow: 0 2px 6px rgba(52, 168, 83, 0.3);
    `;
    downloadBtn.onmouseover = () => downloadBtn.style.background = '#2d8c46';
    downloadBtn.onmouseout = () => downloadBtn.style.background = '#34a853';

    body.appendChild(controls);
    body.appendChild(statusContainer);
    body.appendChild(feedLabel);
    body.appendChild(liveFeed);
    body.appendChild(downloadBtn);

    container.appendChild(header);
    container.appendChild(body);
    document.body.appendChild(container);

    // Logic State
    let leads = [];
    let isScraping = false;
    let isMinimized = false;

    // Minimize toggle
    minimizeBtn.addEventListener('click', () => {
        isMinimized = !isMinimized;
        body.style.display = isMinimized ? 'none' : 'flex';
        minimizeBtn.innerHTML = isMinimized ? '&#43;' : '&#8722;'; // Plus/Minus
    });

    const updateLiveFeed = (lead) => {
        if (leads.length === 1) liveFeed.innerHTML = ''; // clear empty message
        
        const item = document.createElement('div');
        item.style.cssText = `
            border-bottom: 1px solid #f1f3f4;
            padding-bottom: 6px;
            animation: fadeIn 0.3s;
        `;
        item.innerHTML = `
            <div style="font-weight: 600; color: #202124;">${lead["Business Name"]}</div>
            <div style="font-weight: 600; color: #202124; font-size: 13px; margin-bottom: 4px;">${lead["Business Name"]}</div>
            <div style="color: #5f6368; display: flex; flex-direction: column; gap: 3px;">
                <div style="display: flex; justify-content: space-between;">
                    <span>⭐ ${lead["Rating"] || 'N/A'} (${lead["Number of Reviews"] || '0'} reviews)</span>
                    <span style="color: #1a73e8; font-weight: 500;">${lead["Phone Number"] || 'No Phone'}</span>
                </div>
                <div style="font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${lead["Address"]}">&mapstoup; ${lead["Address"] || 'No Address'}</div>
                ${lead["Website URL"] ? `<div style="font-size: 11px; color: #1a73e8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">&link; ${lead["Website URL"]}</div>` : ''}
                ${lead["Emails"] ? `<div style="font-size: 11px; color: #ea4335; font-weight: 500;">&envelope; ${lead["Emails"]}</div>` : ''}
            </div>
        `;
        liveFeed.appendChild(item);
        liveFeed.scrollTop = liveFeed.scrollHeight; // Auto scroll feed
        countDisplay.innerText = leads.length;
    };

    startBtn.addEventListener('click', async () => {
        isScraping = true;
        leads = []; // Reset on new start
        liveFeed.innerHTML = '';
        liveFeed.appendChild(feedEmpty);
        countDisplay.innerText = '0';
        downloadBtn.style.display = 'none';

        startBtn.disabled = true;
        startBtn.style.background = '#e0e0e0';
        startBtn.style.color = '#666';
        startBtn.style.cursor = 'not-allowed';
        
        stopBtn.disabled = false;
        stopBtn.style.background = '#ea4335';
        stopBtn.style.color = 'white';
        stopBtn.style.cursor = 'pointer';
        
        try {
            statusText.innerText = 'Scrolling through results...';
            // Start the extraction process
            await extractLeads();
        } catch(e) {
            console.error(e);
        }
        
        finishScraping();
    });

    stopBtn.addEventListener('click', () => {
        isScraping = false; // The loops will check this flag and break
        finishScraping();
    });

    const finishScraping = () => {
        statusText.innerText = isScraping === false ? 'Scraping stopped.' : 'Scraping complete!';
        isScraping = false;
        
        startBtn.disabled = false;
        startBtn.style.background = '#1a73e8';
        startBtn.style.color = 'white';
        startBtn.style.cursor = 'pointer';
        
        stopBtn.disabled = true;
        stopBtn.style.background = '#e0e0e0';
        stopBtn.style.color = '#666';
        stopBtn.style.cursor = 'not-allowed';
        
        if (leads.length > 0) {
            downloadBtn.style.display = 'block';
        }
    };

    downloadBtn.addEventListener('click', () => {
        downloadCSV(leads);
    });

    function delay(ms) {
        return new Promise(res => setTimeout(res, ms));
    }

    async function extractLeads() {
        const feed = document.querySelector('div[role="feed"]');
        if (!feed) {
            statusText.innerText = 'Error: Cannot find list panel.';
            return;
        }

        const seenKeys = new Set(); // tracks normalized name + place id for dedup
        let retries = 0;
        let lastHeight = 0;

        while (isScraping) {
            // Re-fetch all currently loaded listings
            const listings = Array.from(document.querySelectorAll('a.hfpxzc'));
            
            let foundNew = false;

            let processedInThisBatch = 0;

            for (let i = 0; i < listings.length; i++) {
                if (!isScraping) break; // Break if stopped
                
                const link = listings[i];
                let expectedName = link.getAttribute('aria-label') || '';
                
                // Normalize key: lowercase + trimmed to avoid near-duplicate misses
                const normalizedKey = expectedName.trim().toLowerCase();
                if (!expectedName || seenKeys.has(normalizedKey)) {
                    continue; // Already processed
                }
                
                foundNew = true;
                processedInThisBatch++;
                seenKeys.add(normalizedKey);
                
                statusText.innerText = 'Extracting data...';

                // Scroll into view to actually trigger the map's lazy loading to fetch MORE elements
                link.scrollIntoView({ behavior: 'smooth', block: 'center' });
                await delay(800);
                
                // Click to open side panel
                link.click();
                
                // Wait dynamically for correct panel to fully load
                // We check that the heading changed to match this business AND
                // that the panel's content (address) is also loaded, so we don't
                // accidentally read data from the previously-open business.
                let retryCount = 0;
                let actualName = expectedName;
                let panelReady = false;
                while (retryCount < 12 && isScraping) {
                    await delay(500);
                    const nameEl = document.querySelector('h1.DUwDvf');
                    const addressLoaded = document.querySelector('button[data-item-id="address"]');
                    if (nameEl && addressLoaded) {
                        const detailName = nameEl.innerText.trim();
                        // Accept if either name contains the other (handles truncated aria-labels)
                        if (
                            detailName.toLowerCase().includes(expectedName.trim().toLowerCase().slice(0, 15)) ||
                            expectedName.trim().toLowerCase().includes(detailName.toLowerCase().slice(0, 15))
                        ) {
                            actualName = detailName;
                            panelReady = true;
                            break;
                        }
                    }
                    retryCount++;
                }
                // If panel never matched, skip this business to avoid data bleed
                if (!panelReady) {
                    seenKeys.delete(normalizedKey); // allow retry on next loop
                    continue;
                }

                if (!isScraping) break;

                // Extract data
                const ratingEl = document.querySelector('div.F7nice > span:first-child');
                const rating = ratingEl ? ratingEl.innerText : '';
                
                const reviewEl = document.querySelector('div.F7nice span[aria-label*="reviews"]');
                let reviews = '';
                if (reviewEl) {
                    reviews = reviewEl.getAttribute('aria-label').replace(/[^0-9]/g, '');
                    if(!reviews) reviews = reviewEl.innerText.replace(/[^0-9]/g, '');
                }
                
                const addressEl = document.querySelector('button[data-item-id="address"]');
                const address = addressEl ? addressEl.innerText.replace(/\n/g, ', ') : '';
                
                const phoneEl = document.querySelector('button[data-item-id^="phone:"]');
                const phone = phoneEl ? phoneEl.innerText : '';
                
                // Wait a tiny bit extra so the website link (lazy-loaded) has time to appear
                await delay(300);
                const websiteEl = document.querySelector('a[data-item-id="authority"]');
                const website = websiteEl ? websiteEl.getAttribute('href') : '';

                // Capture Maps URL after panel is confirmed loaded
                const mapsUrl = window.location.href;
                
                let email = '';
                if (website && chrome.runtime) {
                    statusText.innerText = 'Scanning website...';
                    try {
                        const response = await new Promise((resolve) => {
                            const timeout = setTimeout(() => resolve({ emails: [] }), 4000);
                            chrome.runtime.sendMessage({ action: "scan_website", url: website }, (res) => {
                                clearTimeout(timeout);
                                if (chrome.runtime.lastError) resolve({ emails: [] });
                                else resolve(res);
                            });
                        });
                        if (response && response.emails && response.emails.length > 0) {
                            email = response.emails.join(', ');
                        }
                    } catch (e) {
                        // ignore
                    }
                }
                
                // Secondary dedup guard: use place ID from Maps URL to catch
                // businesses with identical names but different locations
                const placeIdMatch = mapsUrl.match(/place\/([^/]+)\//);
                const placeId = placeIdMatch ? placeIdMatch[1] : '';
                const urlKey = placeId || mapsUrl;
                if (seenKeys.has(urlKey)) {
                    continue; // Exact same place already captured
                }
                if (urlKey) seenKeys.add(urlKey);

                const leadObj = {
                    "Business Name": actualName,
                    "Rating": rating,
                    "Number of Reviews": reviews,
                    "Address": address,
                    "Phone Number": phone || 'No Phone',
                    "Website URL": website || 'No Website',
                    "Google Maps Listing URL": mapsUrl,
                    "Emails": email || 'No Email'
                };
                
                leads.push(leadObj);
                updateLiveFeed(leadObj);
            }

            if (!isScraping) break;

            if (!isScraping) break;

            // If we didn't process anything new in this batch, forcefully scroll the main feed container down
            // to trigger Google Maps' infinite loader
            if (processedInThisBatch === 0 || lastHeight === feed.scrollHeight) {
                feed.scrollTop = feed.scrollHeight;
                statusText.innerText = 'Loading more entries...';
                await delay(1500);
            }
            statusText.innerText = 'Loading more entries...';
            await delay(1500);

            // Check if end
            const endMarker = document.querySelector('.HlvSq');
            if (endMarker && endMarker.innerText.includes("end of the list")) {
                 break;
            }

            if (feed.scrollHeight === lastHeight && !foundNew) {
                retries++;
                if (retries >= 3) {
                    break; // Truly hit the end
                }
            } else {
                retries = 0;
                lastHeight = feed.scrollHeight;
            }
        }
    }

    function downloadCSV(data) {
        if (!data || !data.length) return;
        
        const headers = Object.keys(data[0]);
        const csvRows = [];
        
        csvRows.push(headers.join(','));
        
        for (const row of data) {
            const values = headers.map(header => {
                let val = row[header] === null || row[header] === undefined ? '' : String(row[header]);
                const escaped = val.replace(/"/g, '""');
                return '"' + escaped + '"';
            });
            csvRows.push(values.join(','));
        }
        
        const csvString = csvRows.join('\n');
        const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
        const blob = new Blob([bom, csvString], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.setAttribute('href', url);
        a.setAttribute('download', 'google_maps_leads.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}

// Add CSS animations
const style = document.createElement('style');
style.innerHTML = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-5px); }
        to { opacity: 1; transform: translateY(0); }
    }
    #gmaps-scraper-container * {
        box-sizing: border-box;
    }
`;
document.head.appendChild(style);

// Auto inject 
injectFloatingButtons();

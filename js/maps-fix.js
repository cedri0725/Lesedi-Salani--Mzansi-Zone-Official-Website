// Leaflet Map Fix for Products Page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Maps Fix loaded');
    
    const mapElement = document.getElementById('store-map');
    if (!mapElement) {
        console.log('Store map element not found');
        return;
    }

    // Check if Leaflet is loaded
    if (typeof L === 'undefined') {
        console.error('Leaflet library not loaded');
        // Load Leaflet dynamically
        loadLeafletDynamically();
        return;
    }

    initializeMap();
});

function initializeMap() {
    console.log('Initializing map...');
    
    try {
        // Use Musina, South Africa coordinates
        const musinaCoords = [-22.3416, 30.0396];
        
        // Initialize map
        const map = L.map('store-map').setView(musinaCoords, 15);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
        }).addTo(map);
        
        // Add custom marker
        const customIcon = L.divIcon({
            html: '<i class="fas fa-map-marker-alt" style="color: #32cd32; font-size: 24px;"></i>',
            iconSize: [24, 24],
            className: 'custom-leaflet-marker'
        });
        
        // Add marker for Mzansi Zone
        L.marker(musinaCoords, { icon: customIcon })
            .addTo(map)
            .bindPopup(`
                <div style="text-align: center;">
                    <h4 style="margin: 5px 0; color: #32cd32;">Mzansi Zone</h4>
                    <p style="margin: 5px 0;">11 Klaff Ave, Musina</p>
                    <p style="margin: 5px 0; font-size: 12px; color: #666;">
                        <i class="fas fa-clock"></i> Mon-Sat: 7:30AM-4:30PM<br>
                        <i class="fas fa-phone"></i> 073 624 9001
                    </p>
                    <button onclick="openGoogleMaps()" style="background: #32cd32; color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer; margin-top: 5px;">
                        <i class="fas fa-directions"></i> Get Directions
                    </button>
                </div>
            `)
            .openPopup();
        
        console.log('Map initialized successfully');
        
    } catch (error) {
        console.error('Error initializing map:', error);
        // Fallback: Show error message
        document.getElementById('store-map').innerHTML = `
            <div style="text-align: center; padding: 40px; color: #666;">
                <i class="fas fa-map-marked-alt" style="font-size: 48px; margin-bottom: 15px;"></i>
                <h3>Store Location</h3>
                <p>11 Klaff Ave, Musina, Limpopo</p>
                <button onclick="openGoogleMaps()" style="background: #32cd32; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin-top: 10px;">
                    <i class="fas fa-directions"></i> Open in Google Maps
                </button>
            </div>
        `;
    }
}

function loadLeafletDynamically() {
    console.log('Loading Leaflet dynamically...');
    
    // Load Leaflet CSS
    const leafletCSS = document.createElement('link');
    leafletCSS.rel = 'stylesheet';
    leafletCSS.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(leafletCSS);
    
    // Load Leaflet JS
    const leafletJS = document.createElement('script');
    leafletJS.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    leafletJS.onload = initializeMap;
    leafletJS.onerror = function() {
        console.error('Failed to load Leaflet dynamically');
        showMapFallback();
    };
    document.head.appendChild(leafletJS);
}

function showMapFallback() {
    document.getElementById('store-map').innerHTML = `
        <div style="text-align: center; padding: 40px; background: #f8f9fa; border-radius: 10px;">
            <i class="fas fa-store" style="font-size: 48px; color: #32cd32; margin-bottom: 15px;"></i>
            <h3>Visit Our Store</h3>
            <p><strong>Mzansi Zone</strong></p>
            <p>11 Klaff Ave, Musina</p>
            <p>Limpopo Province, South Africa</p>
            <div style="margin-top: 20px;">
                <button onclick="openGoogleMaps()" style="background: #32cd32; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin: 5px;">
                    <i class="fas fa-directions"></i> Google Maps
                </button>
                <button onclick="openWaze()" style="background: #333; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin: 5px;">
                    <i class="fas fa-car"></i> Waze
                </button>
            </div>
        </div>
    `;
}

// Global functions for map buttons
function openGoogleMaps() {
    window.open('https://maps.google.com?q=11+Klaff+Ave+Musina+South+Africa', '_blank');
}

function openWaze() {
    window.open('https://waze.com/ul?q=11%20Klaff%20Ave%2C%20Musina%2C%20South%20Africa&navigate=yes', '_blank');
}
import { db } from './db.js';

let map;
let userLocation = null;

document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initScrollAnimations();
    lucide.createIcons();
});

function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    // We'll observe elements as they are rendered
    window.scrollObserver = observer;
}

function initMap() {
    // Default center (Jakarta) if geolocation fails
    const defaultCenter = [-6.2088, 106.8456];
    map = L.map('map').setView(defaultCenter, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Try to get user location
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition((position) => {
            userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            map.setView([userLocation.lat, userLocation.lng], 14);

            // Add user marker
            L.marker([userLocation.lat, userLocation.lng], {
                icon: L.divIcon({
                    className: 'user-marker',
                    html: '<div style="background: #9CD5FF; width: 15px; height: 15px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>'
                })
            }).addTo(map).bindPopup('Lokasi Anda');

            renderStores();
        }, (error) => {
            console.warn("Geolocation failed:", error);
            renderStores(); // Still render stores but without distance sort
        });
    } else {
        renderStores();
    }
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180);
}

function renderStores() {
    const data = db.get();
    const storeList = document.getElementById('store-list');

    // Calculate distance for all stores if user location is available
    let storesWithDistance = data.stores.map(store => {
        let distance = null;
        if (userLocation) {
            distance = calculateDistance(userLocation.lat, userLocation.lng, store.lat, store.lng);
        }
        return { ...store, distance };
    });

    // Sort by distance if available
    if (userLocation) {
        storesWithDistance.sort((a, b) => a.distance - b.distance);
    }

    // Only take top 6
    storesWithDistance = storesWithDistance.slice(0, 6);

    // Add markers to map
    storesWithDistance.forEach(store => {
        L.marker([store.lat, store.lng]).addTo(map)
            .bindPopup(`<b>${store.name}</b><br>${store.address}`);
    });

    // Render list
    storeList.innerHTML = storesWithDistance.map((store, i) => `
        <div class="store-item animate-on-scroll" style="transition-delay: ${i * 0.1}s">
            <img src="${store.image}" alt="${store.name}" class="store-thumb">
            <div class="store-info">
                <h3 style="font-size: 1rem; margin-bottom: 2px;">${store.name}</h3>
                <p style="font-size: 0.8rem; color: #666; margin-bottom: 8px;">${store.address}</p>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-weight: 700; color: var(--panel-color); font-size: 0.9rem;">
                        ${store.distance ? store.distance.toFixed(1) + ' km' : '- km'}
                    </span>
                    <a href="https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}" target="_blank" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">
                        Rute <i data-lucide="external-link" style="width: 12px; height: 12px; vertical-align: middle;"></i>
                    </a>
                </div>
            </div>
        </div>
    `).join('');

    // Start observing new elements
    document.querySelectorAll('.animate-on-scroll').forEach(el => window.scrollObserver.observe(el));

    lucide.createIcons();
}

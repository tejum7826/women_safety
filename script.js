
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCNkxrEGKrD2VfDWyE4Y_NA0bZgARs6XP0",
  authDomain: "women-safety-ai-89165.firebaseapp.com",
  projectId: "women-safety-ai-89165",
  storageBucket: "women-safety-ai-89165.firebasestorage.app",
  messagingSenderId: "116530699307",
  appId: "1:116530699307:web:81252675920a5a1a881e6e"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();
const API = "http://localhost:5000";
let lastAlertCount = 0;
async function register(event) {
    event.preventDefault();   // VERY IMPORTANT

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    const res = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role })
    });

    const data = await res.json();

    if (res.ok) {
        alert("Registration Successful ✅ Please Login");
        window.location.href = "login.html";
    } else {
        alert(data.message);
    }
}

/* ---------------- LOGIN ---------------- */

async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();

   if (data.token) {

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);

    if (data.role === "police") {
        window.location.href = "police.html";
    } else {
        window.location.href = "female.html";
    }

    } else {
    alert("Login failed!");
     }
}

/* ---------------- LOGOUT ---------------- */

function logout() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

/* ---------------- LOAD ALERTS ---------------- */

async function loadAlerts() {
    const token = localStorage.getItem("token");

    const res = await fetch(`${API}/api/police/alerts`, {
        headers: { "Authorization": `Bearer ${token}` }
    });

    const alerts = await res.json();
    if (!Array.isArray(alerts)) {
    console.error("Invalid response:", alerts);
    return;
}
    const body = document.getElementById("alertsBody");
    body.innerHTML = "";

    let pending = 0;
    let resolved = 0;

    if (alerts.length > lastAlertCount) {
       
    }
    lastAlertCount = alerts.length;

    alerts.forEach(alert => {

        const status = alert.status.toLowerCase();
        if (status === "pending") pending++;
        else resolved++;

        const mapLink = alert.latitude && alert.longitude
            ? `https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`
            : "#";

        const imageTag = alert.image
            ? `<img src="http://localhost:5000/uploads/${alert.image}" class="alert-img">`
            : "No Image";

        body.innerHTML += `
            <tr class="alert-row">
                <td>${alert.id}</td>
                <td>${alert.user_id}</td>
                <td>
                    ${alert.latitude && alert.longitude
                        ? `<a href="${mapLink}" target="_blank" class="map-btn">View Map</a>`
                        : "No Location"}
                </td>
                <td>${imageTag}</td>
                <td>
                    <span class="status-${status}">
                        ${status}
                    </span>
                </td>
                <td>
                    ${status === "pending"
                        ? `<button class="resolve-btn" onclick="updateStatus(${alert.id})">Resolve</button>`
                        : "✔"}
                </td>
            </tr>
        `;
    });

    document.getElementById("totalCount").innerText = alerts.length;
    document.getElementById("pendingCount").innerText = pending;
    document.getElementById("resolvedCount").innerText = resolved;
}

/* ---------------- UPDATE STATUS ---------------- */

async function updateStatus(id) {
    const token = localStorage.getItem("token");

    await fetch(`${API}/api/police/alerts/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: "resolved" })
    });

    loadAlerts();
}



/* ---------------- AUTO REFRESH ---------------- */

if (window.location.pathname.includes("police.html")) {
    loadAlerts();
    loadHeatmap();
    
}


/* ---------------- FEMALE SOS ---------------- */

async function sendSOS() {

if (!navigator.geolocation) {  
    alert("Geolocation not supported!");  
    return;  
}  

navigator.geolocation.getCurrentPosition(async (position) => {  

    const lat = position.coords.latitude;  
    const lng = position.coords.longitude;  

    document.getElementById("locationStatus").innerText =  
        `Location Captured: ${lat}, ${lng}`;  

    const imageFile = document.getElementById("imageInput").files[0];  

    const formData = new FormData();  
    formData.append("latitude", lat);  
    formData.append("longitude", lng);  

    if (imageFile) {  
        formData.append("image", imageFile);  
    }  

    const token = localStorage.getItem("token");  

    const res = await fetch("http://localhost:5000/api/alerts/send", {  
        method: "POST",  
        headers: {  
            "Authorization": `Bearer ${token}`  
        },  
        body: formData  
    });  

   const data = await res.json();

if (res.ok) {
    alert("SOS Sent Successfully 🚨");
    loadHistory();
} else {
    alert(data.message || "SOS Failed");
} 

});

}

/* ---------------- IMAGE PREVIEW ---------------- */

function previewImage(event) {
    const preview = document.getElementById("preview");
    preview.src = URL.createObjectURL(event.target.files[0]);
    preview.style.display = "block";
}

/* ---------------- LOAD HISTORY ---------------- */

async function loadHistory() {

    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/api/alerts/my", {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const alerts = await res.json();
    const body = document.getElementById("historyBody");
    body.innerHTML = "";

    alerts.forEach(alert => {
        body.innerHTML += `
            <tr>
                <td>${alert.id}</td>
                <td>${alert.status}</td>
                <td>${new Date(alert.created_at).toLocaleString()}</td>
            </tr>
        `;
    });
}

if (window.location.pathname.includes("female.html")) {
    loadHistory();
}




async function loadHeatmap() {

  const snapshot = await db.collection("alerts_ai").get();

  const heatData = [];

  snapshot.forEach(doc => {

    const data = doc.data();

    const lat = parseFloat(data.latitude);
    const lng = parseFloat(data.longitude);

    

    heatData.push([lat, lng, 0.5]);

  });

  const map = L.map('heatmap').setView([15.8497, 74.4977], 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(map);

  L.heatLayer(heatData, { radius: 25 }).addTo(map);

}
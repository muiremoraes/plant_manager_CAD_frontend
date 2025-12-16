
async function loginUser() {
    console.log("LOGIN CLICKED");

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
	console.log(JSON.stringify({ username, password }));

    const res = await fetch("https://plant-manager-cad.onrender.com/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    console.log("LOGIN RESPONSE:", data);

    if (res.status === 200) {
        localStorage.setItem("token", data.token);
        window.location.href = "dashboard.html";
    } else {
        document.getElementById("loginMsg").innerText = data.message || "Login failed";
    }
}

async function registerUser() {
    const username = document.getElementById("regUsername").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;

    const res = await fetch("https://plant-manager-cad.onrender.com/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password })
    });

    const data = await res.json();
    document.getElementById("registerMsg").innerText = data.message;
}










function logout() {
    localStorage.removeItem("token");
    window.location.href = "auth.html";
}
async function fetchPlants() {
    const token = localStorage.getItem("token");

    const res = await fetch("https://plant-manager-cad.onrender.com/plants", {
        headers: { "Authorization": "Bearer " + token }
    });

    const plants = await res.json();
    const container = document.getElementById("plantsContainer");
    container.innerHTML = "";

    if (Array.isArray(plants)) {
        plants.forEach(p => {
            const div = document.createElement("div");

            div.innerHTML = `
			<div class="card">
				<img class="card-img-top" src="${p.image_url}" alt="${p.name}" >
				<div class="card-body">
				<h5 class="card-title">${p.name}</h5>
				<p class="card-text">
					Location: ${p.location}<br>
					Date: ${p.date_planted}<br>
					Height: ${p.height} cm<br>
					Notes: ${p.notes || 'no note'}<br>
					Watered: ${p.watered ? 'Yes' : 'No'}
				</p>
				<button class="btn btn-primary btn-sm" onclick="editPlant(${p.id})">Edit</button>
				<button class="btn btn-danger btn-sm" onclick="deletePlant(${p.id})">Delete</button>
				</div>
			</div>
            `;

            container.appendChild(div);
        });
    } else {
        container.innerText = plants.message || "No plants found";
    }
}

async function addPlant() {
    const token = localStorage.getItem("token");

    const name = document.getElementById("plantName").value;
    const location = document.getElementById("plantLocation").value;
    const date_planted = document.getElementById("plantDate").value;
    const height = document.getElementById("plantHeight").value;
	const watered = document.getElementById("plantWatered").checked;
    const notes = document.getElementById("plantNote").value; 

    const res = await fetch("https://plant-manager-cad.onrender.com/plants", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ name, location, date_planted, height, watered, notes })
    });

    const data = await res.json();
    document.getElementById("plantMsg").innerText = data.message;
	
	if (res.status === 201){
		document.getElementById("plantName").value="";
		document.getElementById("plantLocation").value="";
		document.getElementById("plantDate").value="";
		document.getElementById("plantHeight").value="";
		document.getElementById("plantName").value="";
		document.getElementById("plantWatered").checked=false;
		document.getElementById("plantNote").value="";
	}

	
    fetchPlants();
}



async function editPlant(id) {
    const token = localStorage.getItem("token");

    const name = prompt("New name (leave blank to keep current):");
    const location = prompt("New location:");
    const date_planted = prompt("New date ie. 30/12/2025):");
    const height = prompt("New height:");
    const notes = document.getElementById("plantNote").value; 
	
    const body = {};
    if (name) body.name = name;
    if (location) body.location = location;
    if (date_planted) body.date_planted = date_planted;
    if (height) body.height = parseFloat(height);
	if (notes) body.notes = notes;

    const res = await fetch(`https://plant-manager-cad.onrender.com/plants/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify(body)
    });

    const data = await res.json();
    alert(data.message);
    fetchPlants();
}



async function deletePlant(id) {
    const token = localStorage.getItem("token");

    const res = await fetch(`https://plant-manager-cad.onrender.com/plants/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": "Bearer " + token
        }
    });

    const data = await res.json();
    alert(data.message);
    fetchPlants();
}









async function getWeather() {
    const city = document.getElementById("weatherCity").value;

    const res = await fetch(`https://plant-manager-cad.onrender.com/weather/${city}`);
    const data = await res.json();

    const container = document.getElementById("weatherContainer");

    if (res.status === 200) {
        container.innerHTML = `
            <ul>
                <li>City: ${data.city}, ${data.country}</li>
                <li>Temperature: ${data.temperature} °C</li>
                <li>Condition: ${data.description}</li>
            </ul>
        `;
    } else {
        container.innerText = data.error || "Weather unavailable";
    }
}


if (window.location.pathname.endsWith("dashboard.html")) {
    fetchPlants();
}

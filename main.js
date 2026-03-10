const container = document.querySelector('.cards_container');
const button = document.querySelector('.load_btn');
const form = document.querySelector('#carForm');
const submitBtn = document.querySelector('#submitBtn');
const cancelBtn = document.querySelector('#cancelBtn');
const formTitle = document.querySelector('#formTitle');
const editBadge = document.querySelector('#editBadge');
const searchInput = document.querySelector('#searchInput');

const API = "http://localhost:4100/cars";
let editMode = false;
let currentEditId = null;
let allCars = []; 

async function loadCars() {
    button.innerText = "Garaž ochilmoqda...";
    try {
        const res = await fetch(API);
        allCars = await res.json(); 
        
        button.style.display = "none";
        container.classList.remove("hidden");
        
        displayCars(allCars); 
    } catch (err) {
        alert("Server bilan aloqa yo'q");
        button.innerText = "Explore Garage";
    }
}


function displayCars(cars) {
    container.innerHTML = "";
    if (cars.length === 0) {
        container.innerHTML = `<p class="text-slate-500 text-lg">Hech narsa topilmadi...</p>`;
        return;
    }

    cars.forEach(car => {
        const card = document.createElement("div");
        card.className = "w-[340px] bg-white rounded-3xl shadow-lg overflow-hidden border border-slate-200 group hover:shadow-2xl transition duration-500";

        card.innerHTML = `
            <div class="bg-slate-800 p-5 text-white flex justify-between items-center">
                <div>
                    <h2 class="text-xl font-bold">${car.model}</h2>
                    <p class="text-slate-400 text-xs tracking-widest uppercase">${car.year} Edition</p>
                </div>
                <div class="flex gap-2">
                    <button class="edit_btn bg-blue-500/20 hover:bg-blue-500 text-blue-400 hover:text-white px-3 py-1 rounded-lg border border-blue-500/50 transition text-sm font-semibold">✎ Edit</button>
                    <button class="delete_btn bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white px-3 py-1 rounded-lg border border-red-500/50 transition text-sm font-semibold">✕</button>
                </div>
            </div>
            <div class="p-5">
                <img src="${car.image}" class="w-full h-44 object-cover rounded-2xl mb-4 shadow-md">
                <div class="grid grid-cols-2 gap-3 mb-4">
                    <div class="bg-slate-50 p-2 rounded-lg text-center border border-slate-100">
                        <span class="block text-[10px] text-slate-400 font-bold uppercase">Power</span>
                        <span class="font-bold text-slate-700">${car.horsePower} HP</span>
                    </div>
                    <div class="bg-slate-50 p-2 rounded-lg text-center border border-slate-100">
                        <span class="block text-[10px] text-slate-400 font-bold uppercase">Speed</span>
                        <span class="font-bold text-slate-700">${car.speed} km/h</span>
                    </div>
                    <div class="bg-amber-50 p-2 rounded-lg text-center border border-amber-100">
                        <span class="block text-[10px] text-amber-500 font-bold uppercase">Rating</span>
                        <span class="font-bold text-slate-700">★ ${car.rating}</span>
                    </div>
                    <div class="patch_views bg-green-50 p-2 rounded-lg text-center border border-green-100 cursor-pointer hover:bg-green-100 transition">
                        <span class="block text-[10px] text-green-500 font-bold uppercase">Views +</span>
                        <span class="font-bold text-slate-700">${car.views}</span>
                    </div>
                </div>
            </div>
        `;


        card.querySelector('.delete_btn').onclick = async () => {
            if(confirm("O'chirilsinmi?")) {
                await fetch(`${API}/${car.id}`, { method: "DELETE" });
                loadCars();
            }
        };

        card.querySelector('.patch_views').onclick = async () => {
            await fetch(`${API}/${car.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ views: car.views + 1 })
            });
            loadCars();
        };

        card.querySelector('.edit_btn').onclick = () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            editMode = true;
            currentEditId = car.id;
            form[1].value = car.model;
            form[2].value = car.image;
            form[3].value = car.year;
            form[4].value = car.horsePower;
            form[5].value = car.speed;
            form[6].value = car.rating;
            form[7].value = car.views;

            submitBtn.innerText = "Save Changes";
            submitBtn.className = "flex-1 bg-amber-500 text-white p-3 rounded-xl font-bold";
            cancelBtn.classList.remove('hidden');
            formTitle.innerText = "Edit Car Details";
            editBadge.classList.remove('hidden');
        };

        container.appendChild(card);
    });
}

// 3. Search logikasi (Qidiruv)
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allCars.filter(car => 
        car.model.toLowerCase().includes(term) || 
        car.year.toString().includes(term)
    );
    displayCars(filtered);
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const carData = {
        model: form[1].value, image: form[2].value,
        year: Number(form[3].value), horsePower: Number(form[4].value),
        speed: Number(form[5].value), rating: Number(form[6].value),
        views: Number(form[7].value)
    };

    try {
        const method = editMode ? "PUT" : "POST";
        const url = editMode ? `${API}/${currentEditId}` : API;
        
        await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(carData)
        });
        
        resetForm();
        loadCars();
    } catch (err) {
        alert("Error!");
    }
});

function resetForm() {
    editMode = false;
    currentEditId = null;
    form.reset();
    submitBtn.innerText = "Add to Collection +";
    submitBtn.className = "flex-1 bg-blue-600 text-white p-3 rounded-xl font-bold";
    cancelBtn.classList.add('hidden');
    formTitle.innerText = "Add New Vehicle";
    editBadge.classList.add('hidden');
}

cancelBtn.onclick = resetForm;
button.addEventListener("click", loadCars);
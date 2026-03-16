const API_BASE_URL = 'http://localhost:8080/api';

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

async function initApp() {
    await checkAuthStatus();
    await loadMetadata();
    setupEventListeners();
    loadTimetable();
}

let isAuthenticated = false;

async function checkAuthStatus() {
    try {
        const res = await fetch(`${API_BASE_URL}/auth/status`);
        const status = await res.json();
        isAuthenticated = status.authenticated;
        
        const container = document.getElementById('authContainer');
        if (isAuthenticated) {
            container.innerHTML = `
                <button class="btn btn-primary" onclick="openModal()">
                    <span>+</span> Create Entry
                </button>
                <form action="/logout" method="POST" style="display:inline">
                    <button type="submit" class="btn btn-danger">Logout</button>
                </form>
            `;
        } else {
            container.innerHTML = `
                <a href="/login" class="btn btn-primary">Login to Edit</a>
            `;
        }
    } catch (e) {
        console.error("Auth check failed", e);
    }
}

async function loadMetadata() {
    try {
        const [teachers, rooms, subjects] = await Promise.all([
            fetch(`${API_BASE_URL}/metadata/teachers`).then(res => res.json()),
            fetch(`${API_BASE_URL}/metadata/rooms`).then(res => res.json()),
            fetch(`${API_BASE_URL}/metadata/subjects`).then(res => res.json())
        ]);

        populateSelect('teacherId', teachers, 'id', 'name');
        populateSelect('roomId', rooms, 'id', 'roomName');
        populateSelect('subjectId', subjects, 'id', 'subjectName');
    } catch (error) {
        console.error('Error loading metadata:', error);
    }
}

function populateSelect(id, data, valueKey, textKey) {
    const select = document.getElementById(id);
    if (!select) return;
    select.innerHTML = data.map(item => 
        `<option value="${item[valueKey]}">${item[textKey]}</option>`
    ).join('');
}

function setupEventListeners() {
    document.getElementById('entryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveEntry();
    });
}

async function loadTimetable() {
    const year = document.getElementById('yearFilter').value;
    const section = document.getElementById('sectionFilter').value;
    const grid = document.getElementById('timetableGrid');
    
    // Clear previous slots but keep headers
    const headers = grid.querySelectorAll('.grid-header');
    grid.innerHTML = '';
    headers.forEach(h => grid.appendChild(h));

    try {
        const response = await fetch(`${API_BASE_URL}/timetable/filter?year=${year}&section=${section}`);
        const entries = await response.json();
        renderGrid(entries);
    } catch (error) {
        console.error('Error loading timetable:', error);
    }
}

function renderGrid(entries) {
    const grid = document.getElementById('timetableGrid');
    const timeSlots = [
        "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"
    ];
    const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

    timeSlots.forEach(time => {
        // Time label
        const timeLabel = document.createElement('div');
        timeLabel.className = 'time-label';
        timeLabel.innerText = time;
        grid.appendChild(timeLabel);

        days.forEach(day => {
            const slot = document.createElement('div');
            slot.className = 'grid-slot';
            
            const entry = entries.find(e => 
                e.dayOfWeek === day && 
                e.startTime.startsWith(time)
            );

            if (entry) {
                slot.innerHTML = `
                    <div class="entry-card">
                        <div class="entry-subject">${entry.subject.subjectName}</div>
                        <div class="entry-teacher">${entry.teacher.name}</div>
                        <div class="entry-room">${entry.room.roomName}</div>
                    </div>
                `;
            }
            
            grid.appendChild(slot);
        });
    });
}

async function saveEntry() {
    const formData = {
        subject: { id: document.getElementById('subjectId').value },
        teacher: { id: document.getElementById('teacherId').value },
        room: { id: document.getElementById('roomId').value },
        dayOfWeek: document.getElementById('dayOfWeek').value,
        startTime: document.getElementById('startTime').value + ":00",
        endTime: document.getElementById('endTime').value + ":00",
        section: { 
            year: document.getElementById('yearFilter').value,
            sectionName: document.getElementById('sectionFilter').value
        }
    };

    // Note: We need to handle section ID properly. 
    // For simplicity in this demo, we'll fetch the section object or rely on backend to handle mapping.
    // Ideally, the metadata also includes sections.
    
    try {
        // First get the correct section ID
        const sections = await fetch(`${API_BASE_URL}/metadata/sections`).then(res => res.json());
        console.log("Available sections from API:", sections);
        console.log("Searching for:", { year: formData.section.year, sectionName: formData.section.sectionName });

        const section = sections.find(s => 
            Number(s.studyYear) === Number(formData.section.year) && 
            String(s.sectionName).trim().toUpperCase() === String(formData.section.sectionName).trim().toUpperCase()
        );
        
        if (!section) {
            console.error("Section NOT found in:", sections);
            showError("Invalid section selected (Technical mismatch or data not initialized)");
            return;
        }
        
        formData.section = { id: section.id };
        console.log("Submitting form data:", formData);

        const response = await fetch(`${API_BASE_URL}/timetable/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        if (response.status === 403 || response.redirected) {
             showError("Unauthorized! Please login as admin.");
             return;
        }

        if (response.ok) {
            closeModal();
            loadTimetable();
            showSuccess("Entry saved successfully!");
        } else {
            const error = await response.text();
            showError(error);
        }
    } catch (error) {
        showError("Failed to save entry (Network error or Unauthorized)");
    }
}

function openModal() {
    document.getElementById('modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
    document.getElementById('clashMsg').innerText = '';
}

function showError(msg) {
    const clashMsg = document.getElementById('clashMsg');
    clashMsg.innerText = msg;
    clashMsg.style.color = '#ff4d4d';
}

function showSuccess(msg) {
    alert(msg);
}

function exportPdf() {
    window.location.href = `${API_BASE_URL}/timetable/export`;
}

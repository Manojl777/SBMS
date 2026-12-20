
// ==============================
// Initialize Booking Manager
// ==============================

const manager = new BookingManager();

const OPEN_TIME = 540;   // 9:00 AM
const CLOSE_TIME = 990;  // 4:30 PM
const SLOT_SIZE = 30;
const STORAGE_KEY = "sbms_bookings";

const dateInput = document.getElementById("selectedDate");
const startInput = document.getElementById("startTime");
const endInput = document.getElementById("endTime");
const bookingForm = document.getElementById("bookingForm");
const submitButton = bookingForm.querySelector(
    "button[type='submit']"
);


// ==============================
// Date and Time Utilities
// ==============================

function getToday() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatTime(minutes) {
    let hours = Math.floor(minutes / 60);
    let mins = minutes % 60;

    const period = hours >= 12 ? "PM" : "AM";

    hours = hours % 12 || 12;

    return `${hours}:${String(mins).padStart(2, "0")} ${period}`;
}

function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours === 0) {
        return `${mins} min`;
    }

    return `${hours} hr${hours > 1 ? "s" : ""}` +
        (mins ? ` ${mins} min` : "");
}


// ==============================
// Date and Time Validation
// ==============================

function getEarliestStart(date) {

    // Future date: bookings start from 9 AM
    if (date > getToday()) {
        return OPEN_TIME;
    }

    // Previous dates are invalid
    if (date < getToday()) {
        return CLOSE_TIME;
    }

    const now = new Date();

    const currentMinutes =
        now.getHours() * 60 +
        now.getMinutes() +
        now.getSeconds() / 60 +
        now.getMilliseconds() / 60000;

    // Round up to the next 30-minute slot
    const nextSlot =
        Math.ceil(currentMinutes / SLOT_SIZE) * SLOT_SIZE;

    return Math.max(OPEN_TIME, nextSlot);
}

function validateDateTime(date, start, end) {

    if (!date) {
        return "Please select a date.";
    }

    if (date < getToday()) {
        return "Bookings for previous dates are not allowed.";
    }

    if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < OPEN_TIME ||
        end > CLOSE_TIME ||
        start >= end
    ) {
        return "Please select valid start and end timings.";
    }

    if (start % SLOT_SIZE !== 0 || end % SLOT_SIZE !== 0) {
        return "Bookings must follow 30-minute intervals.";
    }

    if (start < getEarliestStart(date)) {
        return "You cannot book a time that has already passed.";
    }

    return null;
}


// ==============================
// Time Dropdowns
// ==============================

function addTimeOption(select, time) {
    const option = document.createElement("option");

    option.value = time;
    option.textContent = formatTime(time);

    select.appendChild(option);
}

function populateStartTimes() {
    const previousStart = startInput.value;

    startInput.innerHTML = "";

    const date = dateInput.value;
    const earliest = getEarliestStart(date);

    if (!date || date < getToday() || earliest >= CLOSE_TIME) {

        const option = document.createElement("option");
        option.value = "";
        option.textContent = "No time slots available";

        startInput.appendChild(option);

        startInput.disabled = true;
        endInput.disabled = true;
        submitButton.disabled = true;

        endInput.innerHTML = "";
        updateDuration();

        return;
    }

    startInput.disabled = false;
    endInput.disabled = false;
    submitButton.disabled = false;

    for (
        let time = earliest;
        time < CLOSE_TIME;
        time += SLOT_SIZE
    ) {
        addTimeOption(startInput, time);
    }

    // Preserve the selected time if still valid
    if (
        previousStart !== "" &&
        Number(previousStart) >= earliest
    ) {
        startInput.value = previousStart;
    }

    if (startInput.value === "") {
        startInput.selectedIndex = 0;
    }

    populateEndTimes();
}

function populateEndTimes() {
    const previousEnd = endInput.value;

    endInput.innerHTML = "";

    if (startInput.value === "") {
        updateDuration();
        return;
    }

    const start = Number(startInput.value);

    for (
        let time = start + SLOT_SIZE;
        time <= CLOSE_TIME;
        time += SLOT_SIZE
    ) {
        addTimeOption(endInput, time);
    }

    if (
        previousEnd !== "" &&
        Number(previousEnd) > start &&
        Number(previousEnd) <= CLOSE_TIME
    ) {
        endInput.value = previousEnd;
    }

    if (endInput.value === "") {
        endInput.selectedIndex = 0;
    }

    updateDuration();
}

function updateDuration() {
    const output = document.getElementById("bookingDuration");

    if (startInput.value === "" || endInput.value === "") {
        output.textContent = "--";
        return;
    }

    const start = Number(startInput.value);
    const end = Number(endInput.value);

    output.textContent = end > start
        ? formatDuration(end - start)
        : "--";
}


// ==============================
// LocalStorage
// ==============================

function saveBookings() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(manager.bookings)
        );

        return true;

    } catch (error) {
        console.error("Unable to save bookings:", error);
        return false;
    }
}

function loadBookings() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return;
        }

        const bookings = JSON.parse(saved);

        if (!Array.isArray(bookings)) {
            return;
        }

        bookings.forEach(booking => {

            // Reconstruct all three trees from saved bookings
            manager.addBooking(
                Number(booking.room),
                booking.date,
                Number(booking.start),
                Number(booking.end),
                booking.lecturer,
                booking.event
            );
        });

    } catch (error) {
        console.error("Unable to load bookings:", error);
    }
}


// ==============================
// Display Booking Messages
// ==============================

function showMessage(message, type) {
    const output = document.getElementById("bookingMessage");

    output.textContent = message;
    output.className = type;
}


// ==============================
// Handle New Booking
// ==============================

bookingForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const room = Number(
        document.getElementById("room").value
    );

    const date = dateInput.value;
    const start = Number(startInput.value);
    const end = Number(endInput.value);

    const lecturer = document
        .getElementById("lecturerName").value;

    const eventName = document
        .getElementById("eventName").value;

    // Validate date and time before booking
    const error = validateDateTime(date, start, end);

    if (error) {
        showMessage(error, "error");
        populateStartTimes();
        return;
    }

    // Booking Manager handles interval clashes
    const result = manager.addBooking(
        room, date, start, end, lecturer, eventName
    );

    if (result.success) {

        const saved = saveBookings();

        showMessage(
            saved
                ? `Booking confirmed! Room ${room}, ` +
                  `${formatTime(start)} - ${formatTime(end)}.`
                : "Booking confirmed, but browser storage failed.",
            saved ? "success" : "error"
        );

        bookingForm.reset();
        populateStartTimes();
        renderAll();

    } else {
        showMessage(result.message, "error");
    }
});


// ==============================
// Dashboard
// ==============================

function renderDashboard() {
    const report = manager.getBlockReport(dateInput.value);

    document.getElementById("totalBookings").textContent =
        report.totalBookings;

    document.getElementById("peakOccupancy").textContent =
        `${report.peakOccupancy} / 5`;

    document.getElementById("operatingHours").textContent =
        formatDuration(report.operatingMinutes);

    document.getElementById("roomUtilization").textContent =
        `${report.roomCapacityUtilization.toFixed(1)}%`;
}


// ==============================
// Seminar Room Schedule
// ==============================

function renderSchedule() {
    const head = document.getElementById("scheduleHead");
    const body = document.getElementById("scheduleBody");

    const date = dateInput.value;
    const earliest = getEarliestStart(date);

    head.innerHTML = "";
    body.innerHTML = "";

    // Generate time headings
    const headerRow = document.createElement("tr");

    const roomHeading = document.createElement("th");
    roomHeading.textContent = "Room";

    headerRow.appendChild(roomHeading);

    for (
        let time = OPEN_TIME;
        time < CLOSE_TIME;
        time += SLOT_SIZE
    ) {
        const th = document.createElement("th");
        th.textContent = formatTime(time);

        headerRow.appendChild(th);
    }

    head.appendChild(headerRow);

    // Generate rows for all five rooms
    for (let room = 1; room <= 5; room++) {

        const row = document.createElement("tr");

        const roomLabel = document.createElement("td");
        roomLabel.textContent = `Room ${room}`;
        roomLabel.className = "room-label";

        row.appendChild(roomLabel);

        const roomBookings = manager.getRoomBookings(
            room, date
        );

        // Generate 15 time slots
        for (
            let time = OPEN_TIME;
            time < CLOSE_TIME;
            time += SLOT_SIZE
        ) {

            const cell = document.createElement("td");

            const booking = roomBookings.find(
                booking =>
                    time >= booking.start &&
                    time < booking.end
            );

            if (booking) {
                cell.className = "booked";
                cell.textContent = "Booked";

                cell.title =
                    `${booking.event}\n` +
                    `Lecturer: ${booking.lecturer}\n` +
                    `${formatTime(booking.start)} - ` +
                    `${formatTime(booking.end)}`;

            } else if (time < earliest) {

                cell.className = "past";
                cell.textContent = "Past";
                cell.title = "This time has already passed";

            } else {

                cell.className = "available";
                cell.textContent = "Free";
                cell.title = "Room is available";
            }

            row.appendChild(cell);
        }

        body.appendChild(row);
    }
}


// ==============================
// Table Utility
// ==============================

function addCell(row, value) {
    const cell = document.createElement("td");

    cell.textContent = value;
    row.appendChild(cell);

    return cell;
}


// ==============================
// Room Reports
// ==============================

function renderRoomReports() {
    const body = document.getElementById("roomReportBody");

    body.innerHTML = "";

    for (let room = 1; room <= 5; room++) {

        const report = manager.getRoomReport(
            room, dateInput.value
        );

        const row = document.createElement("tr");

        addCell(row, `Room ${room}`);
        addCell(row, report.bookings);
        addCell(row, formatDuration(report.operatingMinutes));
        addCell(row, formatDuration(report.idleMinutes));

        const utilizationCell = addCell(
            row,
            `${report.utilization.toFixed(1)}%`
        );

        utilizationCell.className = "utilization-cell";

        const track = document.createElement("div");
        track.className = "progress-track";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = `${report.utilization}%`;

        track.appendChild(fill);
        utilizationCell.appendChild(track);

        body.appendChild(row);
    }
}


// ==============================
// Booking Records
// ==============================

function renderBookings() {
    const body = document.getElementById("bookingTableBody");

    body.innerHTML = "";

    const bookings = manager.getBookings(dateInput.value)
        .sort((a, b) => a.start - b.start || a.room - b.room);

    if (bookings.length === 0) {

        const row = document.createElement("tr");
        const cell = addCell(row, "No bookings for this date");

        cell.colSpan = 7;
        cell.className = "empty-state";

        body.appendChild(row);
        return;
    }

    bookings.forEach(booking => {

        const row = document.createElement("tr");

        addCell(row, `Room ${booking.room}`);
        addCell(row, booking.lecturer);
        addCell(row, booking.event);
        addCell(row, formatTime(booking.start));
        addCell(row, formatTime(booking.end));
        addCell(row, formatDuration(booking.duration));

        const actionCell = document.createElement("td");

        if (booking.start >= getEarliestStart(booking.date)) {

            const button = document.createElement("button");

            button.textContent = "Cancel";
            button.className = "cancel-button";

            button.addEventListener("click", () => {
                cancelBooking(booking.id);
            });

            actionCell.appendChild(button);

        } else {
            actionCell.textContent = "Started / Past";
        }

        row.appendChild(actionCell);
        body.appendChild(row);
    });
}


// ==============================
// Cancel Booking
// ==============================

function cancelBooking(id) {
    const booking = manager.bookings.find(b => b.id === id);

    if (!booking) {
        return;
    }

    // Prevent cancellation after the start time
    if (booking.start < getEarliestStart(booking.date)) {
        showMessage(
            "A booking cannot be cancelled after its start time.",
            "error"
        );

        renderAll();
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) {
        return;
    }

    const result = manager.cancelBooking(id);

    if (result.success) {

        const saved = saveBookings();

        showMessage(
            saved
                ? result.message
                : "Cancelled, but browser storage failed.",
            saved ? "success" : "error"
        );

        renderAll();

    } else {
        showMessage(result.message, "error");
    }
}


// ==============================
// Refresh Website
// ==============================

function renderAll() {
    renderDashboard();
    renderSchedule();
    renderRoomReports();
    renderBookings();
}


// ==============================
// Event Listeners
// ==============================

dateInput.addEventListener("change", function () {

    if (!dateInput.value || dateInput.value < getToday()) {
        dateInput.value = getToday();
    }

    showMessage("", "");

    populateStartTimes();
    renderAll();
});

startInput.addEventListener("change", populateEndTimes);

endInput.addEventListener("change", updateDuration);


// ==============================
// Initialize Application
// ==============================

// Disable previous dates in calendar
dateInput.min = getToday();
dateInput.value = getToday();

// Restore bookings from LocalStorage
loadBookings();

// Initialize website components
populateStartTimes();
renderAll();

// Refresh time restrictions every 30 seconds
setInterval(function () {

    dateInput.min = getToday();

    if (!dateInput.value || dateInput.value < getToday()) {
        dateInput.value = getToday();
    }

    populateStartTimes();
    renderAll();

}, 30000);

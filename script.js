const workshops = [
  {
    id: 1,
    title: "Creative Leadership Lab",
    description: "An action-oriented workshop for leaders who want to foster innovation and stronger creative teams.",
    date: "May 10, 2026",
    duration: "3 hours",
    image: "https://via.placeholder.com/400x250?text=Workshop+1",
  },
  {
    id: 2,
    title: "Brand Storytelling Sprint",
    description: "Discover how to build compelling brand narratives and practical messaging frameworks.",
    date: "May 18, 2026",
    duration: "2.5 hours",
    image: "https://via.placeholder.com/400x250?text=Workshop+2",
  },
  {
    id: 3,
    title: "Workshop Design Intensive",
    description: "Design and deliver engaging workshops with confidence and clarity using proven facilitation tools.",
    date: "May 25, 2026",
    duration: "3 hours",
    image: "https://via.placeholder.com/400x250?text=Workshop+3",
  },
];

const availableSlots = {
  "2026-05-10": ["10:00 AM", "1:00 PM", "4:00 PM"],
  "2026-05-18": ["9:30 AM", "12:30 PM", "3:30 PM"],
  "2026-05-25": ["11:00 AM", "2:00 PM", "5:00 PM"],
};

const workshopCards = document.getElementById("workshopCards");
const bookingModal = document.getElementById("bookingModal");
const closeModal = document.getElementById("closeModal");
const workshopSelect = document.getElementById("workshopSelect");
const nameInput = document.getElementById("nameInput");
const emailInput = document.getElementById("emailInput");
const timeInput = document.getElementById("timeInput");
const bookingForm = document.getElementById("bookingForm");
const formNote = document.getElementById("formNote");
const modalDescription = document.getElementById("modalDescription");
const selectedDateText = document.getElementById("selectedDateText");
const timeSlots = document.getElementById("timeSlots");
const calendarGrid = document.getElementById("calendarGrid");
const monthLabel = document.getElementById("monthLabel");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

let selectedDate = null;
let currentDate = new Date(2026, 4, 1); // May 2026
let selectedSlot = "";

function renderWorkshopCards() {
  workshopCards.innerHTML = "";
  workshops.forEach((workshop) => {
    const card = document.createElement("article");
    card.className = "workshop-card";
    card.innerHTML = `
      <img src="${workshop.image}" alt="${workshop.title} placeholder" />
      <div>
        <h3 class="card-title">${workshop.title}</h3>
        <div class="card-meta">
          <span>${workshop.date}</span>
          <span>${workshop.duration}</span>
        </div>
        <p class="card-copy">${workshop.description}</p>
      </div>
      <button class="btn btn-primary" data-workshop-id="${workshop.id}">Sign Up</button>
    `;
    workshopCards.appendChild(card);
  });
}

function populateWorkshopSelect() {
  workshopSelect.innerHTML = "";
  workshops.forEach((workshop) => {
    const option = document.createElement("option");
    option.value = workshop.id;
    option.textContent = `${workshop.title} — ${workshop.date}`;
    workshopSelect.appendChild(option);
  });
}

function formatMonthLabel(date) {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function buildCalendar() {
  calendarGrid.innerHTML = "";
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  monthLabel.textContent = formatMonthLabel(currentDate);

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i += 1) {
    const empty = document.createElement("div");
    empty.className = "date-cell unavailable";
    calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= lastDate; day += 1) {
    const dateKey = new Date(year, month, day).toISOString().slice(0, 10);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "date-cell";
    cell.textContent = day;
    if (availableSlots[dateKey]) {
      cell.addEventListener("click", () => selectDate(dateKey));
    } else {
      cell.classList.add("unavailable");
      cell.disabled = true;
    }
    calendarGrid.appendChild(cell);
  }
}

function selectDate(dateKey) {
  selectedDate = dateKey;
  selectedSlot = "";
  selectedDateText.textContent = new Date(dateKey).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  renderTimeSlots();
}

function renderTimeSlots() {
  timeSlots.innerHTML = "";
  timeInput.value = "";
  if (!selectedDate) {
    timeSlots.innerHTML = "<p>Select a date to view available time slots.</p>";
    return;
  }

  const slots = availableSlots[selectedDate] || [];
  if (slots.length === 0) {
    timeSlots.innerHTML = "<p>No available times on this date.</p>";
    return;
  }

  slots.forEach((slot) => {
    const slotCard = document.createElement("button");
    slotCard.type = "button";
    slotCard.className = "slot-card";
    slotCard.textContent = slot;
    slotCard.addEventListener("click", () => {
      selectedSlot = slot;
      timeInput.value = `${new Date(selectedDate).toLocaleDateString("en-US")} • ${slot}`;
      document.querySelectorAll(".slot-card").forEach((item) => item.classList.remove("selected"));
      slotCard.classList.add("selected");
      openModal();
    });
    timeSlots.appendChild(slotCard);
  });
}

function openModal() {
  if (!selectedDate || !selectedSlot) {
    return;
  }
  const selectedWorkshop = workshops.find((workshop) => workshop.id === Number(workshopSelect.value));
  modalDescription.textContent = `Booking: ${selectedWorkshop.title} on ${new Date(selectedDate).toLocaleDateString("en-US")} at ${selectedSlot}`;
  bookingModal.classList.add("active");
  bookingModal.setAttribute("aria-hidden", "false");
}

function closeModalWindow() {
  bookingModal.classList.remove("active");
  bookingModal.setAttribute("aria-hidden", "true");
}

function handleFormSubmit(event) {
  event.preventDefault();
  if (!nameInput.value.trim() || !emailInput.validity.valid || !timeInput.value.trim()) {
    formNote.textContent = "Please complete every field and select a time slot.";
    return;
  }

  formNote.textContent = `Thanks, ${nameInput.value.trim()}! Your booking request has been received.`;
  bookingForm.reset();
  closeModalWindow();
}

function wireEvents() {
  document.addEventListener("click", (event) => {
    const workshopButton = event.target.closest("button[data-workshop-id]");
    if (workshopButton) {
      const workshopId = Number(workshopButton.dataset.workshopId);
      workshopSelect.value = workshopId;
      if (!selectedDate) {
        const firstAvailableDate = Object.keys(availableSlots)[0];
        selectDate(firstAvailableDate);
      }
      openModal();
    }
  });

  prevMonth.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    buildCalendar();
  });

  nextMonth.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    buildCalendar();
  });

  closeModal.addEventListener("click", closeModalWindow);
  bookingForm.addEventListener("submit", handleFormSubmit);
  bookingModal.addEventListener("click", (event) => {
    if (event.target === bookingModal) {
      closeModalWindow();
    }
  });
}

function init() {
  renderWorkshopCards();
  populateWorkshopSelect();
  buildCalendar();
  renderTimeSlots();
  wireEvents();
}

init();

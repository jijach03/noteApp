let notesData = [];

const elements = {
  overlay: document.querySelector(".overlay"),
  form: document.querySelector(".form"),
  textarea: document.querySelector("textarea"),
  addNoteBtn: document.getElementById("addNoteBtn"),
  showFormBtn: document.getElementById("showFormBtn"),
  searchInput: document.querySelector(".search_input"),
  notesContainer: document.querySelector(".notes-container"),
  counters: {
    all: document.querySelector(".btn-gray span"),
    done: document.querySelector(".btn-green span"),
    pending: document.querySelector(".btn-yellow span"),
  }
};

// Load from localStorage
function loadNotes() {
  const saved = localStorage.getItem("notes");
  notesData = saved ? JSON.parse(saved) : [];
}

// Save to localStorage
function saveNotes() {
  localStorage.setItem("notes", JSON.stringify(notesData));
}

// Update counters
function updateCounters() {
  elements.counters.all.textContent = notesData.length;
  elements.counters.done.textContent = notesData.filter(n => n.status === "done").length;
  elements.counters.pending.textContent = notesData.filter(n => n.status === "pending").length;
}

// Show/hide form
function showForm() {
  elements.overlay.classList.add("showOverlay");
  elements.form.style.bottom = "0%";
  elements.textarea.focus();
}

function hideForm() {
  elements.overlay.classList.remove("showOverlay");
  elements.form.style.bottom = "-100%";
}

// Add note
function addNote(text) {
  const trimmed = text.trim();
  if (!trimmed) return false;

  const newNote = {
    id: Date.now(),
    text: trimmed,
    status: "pending",
    createDate: new Date().toLocaleString()
  };

  notesData.unshift(newNote);
  saveNotes();
  return true;
}

// Toggle status (done <=> pending)
function toggleStatus(noteId) {
  notesData = notesData.map(note => {
    if (note.id === noteId) {
      note.status = note.status === "done" ? "pending" : "done";
    }
    return note;
  });
  saveNotes();
  renderNotes();
}

// Delete note
function deleteNote(noteId) {
  notesData = notesData.filter(note => note.id !== noteId);
  saveNotes();
  renderNotes();
}

// Render all notes
function renderNotes(filteredNotes = notesData) {
  elements.notesContainer.innerHTML = "";

  if (filteredNotes.length === 0) {
    elements.notesContainer.innerHTML = "<p style='text-align:center;'>Aucune note.</p>";
    return;
  }

  filteredNotes.forEach(note => {
    const noteDiv = document.createElement("div");
    noteDiv.className = `note ${note.status === "pending" ? "note-pending" : "note-done"}`;

    const text = document.createElement("p");
    text.textContent = note.text;

    const span = document.createElement("span");
    span.textContent = note.createDate;

    const actions = document.createElement("div");
    actions.className = "actions";

    const doneBtn = document.createElement("button");
    doneBtn.className = "mark-done";
    doneBtn.title = "Changer le statut";
    doneBtn.textContent = note.status === "pending" ? "✔️" : "↩️";
    doneBtn.onclick = () => toggleStatus(note.id);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.title = "Supprimer";
    deleteBtn.textContent = "🗑️";
    deleteBtn.onclick = () => {
      if (confirm("Supprimer cette note ?")) {
        deleteNote(note.id);
      }
    };

    actions.appendChild(doneBtn);
    actions.appendChild(deleteBtn);

    noteDiv.appendChild(text);
    noteDiv.appendChild(actions);
    noteDiv.appendChild(span);

    elements.notesContainer.appendChild(noteDiv);
  });

  updateCounters();
}

// Recherche
function handleSearch(query) {
  const filtered = notesData.filter(note =>
    note.text.toLowerCase().includes(query.toLowerCase())
  );
  renderNotes(filtered);
}

// Événements
elements.showFormBtn.addEventListener("click", showForm);
elements.overlay.addEventListener("click", hideForm);

elements.addNoteBtn.addEventListener("click", () => {
  const text = elements.textarea.value;
  const success = addNote(text);
  if (success) {
    elements.textarea.value = "";
    hideForm();
    renderNotes();
  }
});

elements.searchInput.addEventListener("input", (e) => {
  const query = e.target.value.trim();
  if (query === "") {
    renderNotes();
  } else {
    handleSearch(query);
  }
});

// Initialisation
window.addEventListener("DOMContentLoaded", () => {
  loadNotes();
  renderNotes();
  updateCounters();
});

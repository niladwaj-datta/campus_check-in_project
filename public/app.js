import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  collection,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyB8ZPHURDP9T0SeiZLC6BCiU0AlDpP-4fI",
  authDomain: "campus-checkin-ff6b9.firebaseapp.com",
  projectId: "campus-checkin-ff6b9",
  storageBucket: "campus-checkin-ff6b9.firebasestorage.app",
  messagingSenderId: "109580207015",
  appId: "1:109580207015:web:78365143cf18acebff6c82"
});
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const loginBtn = document.getElementById("loginBtn");
const signInButtons = document.querySelectorAll("[data-google-sign-in]");
const logoutBtn = document.getElementById("logoutBtn");
const authStatus = document.getElementById("auth-status");
const landingPage = document.getElementById("landing-page");
const organizerDashboard = document.getElementById("organizer-dashboard");
const studentDashboard = document.getElementById("student-dashboard");
const passesGrid = document.getElementById("passes-grid");
const cardTemplate = document.getElementById("card-template");
const searchInput = document.getElementById("pass-search");
const filterBtns = document.querySelectorAll(".filter-btn");
const statTotal = document.getElementById("stat-total");
const statChecked = document.getElementById("stat-checked");
const statPending = document.getElementById("stat-pending");
const registrationForm = document.getElementById("registration-form");
const registrationName = document.getElementById("registration-name");
const registrationEmail = document.getElementById("registration-email");
const registrationSubmit = document.getElementById("registration-submit");
const registrationError = document.getElementById("registration-error");
const registrationView = document.getElementById("registration-view");
const studentPass = document.getElementById("student-pass");
const studentPassStatus = document.getElementById("student-pass-status");

let activeFilter = "all";
let currentUser = null;
let registrationInProgress = false;
let students = [];
let authRevision = 0;
let unsubscribeStudents = () => {};
let unsubscribeStudent = () => {};

function setStatus(message) {
  authStatus.textContent = message;
}

function formatCheckInTime(student) {
  if (!student.checkedInAt || typeof student.checkedInAt.toDate !== "function") {
    return "Checked In";
  }
  const time = student.checkedInAt.toDate().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
  return `Appeared · ${time}`;
}

function updateStatsAndFilter() {
  const query = searchInput.value.trim().toLowerCase();
  let checked = 0;
  let pending = 0;

  passesGrid.querySelectorAll(".pass-card").forEach(card => {
    const status = card.dataset.status;
    if (status === "checked") checked++;
    else pending++;

    const matchesFilter = activeFilter === "all" || status === activeFilter;
    const matchesQuery = !query || card.dataset.search.includes(query);
    card.hidden = !(matchesFilter && matchesQuery);
  });

  statTotal.textContent = `${students.length} Registered`;
  statChecked.textContent = `${checked} Checked In`;
  statPending.textContent = `${pending} Pending`;
}

function renderStudents() {
  passesGrid.querySelectorAll(".pass-card").forEach(card => card.remove());

  students.forEach(student => {
    const fragment = cardTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".pass-card");
    const checkedIn = student.status === "checked_in";
    const statusBadge = card.querySelector(".status-badge");
    const statusIcon = card.querySelector("[data-field='status-icon']");
    const checkInButton = card.querySelector(".checkin-btn");

    card.dataset.passId = student.id;
    card.dataset.status = checkedIn ? "checked" : "pending";
    card.dataset.search = [
      student.name,
      student.rollNumber,
      student.branch,
      student.email,
      student.id
    ].filter(Boolean).join(" ").toLowerCase();

    card.querySelector("[data-field='pass-id']").textContent = `PASS · ${student.id}`;
    card.querySelector("[data-field='name']").textContent = student.name || "Unnamed student";
    card.querySelector("[data-field='roll-number']").textContent = student.rollNumber || "—";
    card.querySelector("[data-field='branch']").textContent = student.branch || "—";
    card.querySelector("[data-field='email']").textContent = student.email || "—";

    if (checkedIn) {
      statusBadge.className = "status-badge inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-success-container dark:bg-dark-success-container text-on-success-container dark:text-dark-on-success-container border border-success dark:border-dark-success font-body text-label-md shrink-0";
      statusIcon.textContent = "check_circle";
      card.querySelector("[data-field='status']").textContent = "Checked In";
      card.querySelector(".checkin-time").textContent = formatCheckInTime(student);
      checkInButton.disabled = true;
      checkInButton.removeAttribute("data-action");
      checkInButton.className = "checkin-btn inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-surface-container-high dark:bg-dark-surface-container text-on-surface-variant dark:text-dark-on-surface-variant border border-outline-variant dark:border-dark-outline-variant opacity-75 cursor-not-allowed";
      checkInButton.innerHTML = '<span class="material-symbols-outlined text-body-md" aria-hidden="true">done_all</span><span class="font-body text-label-lg" data-design-text-token="label-lg">Checked In</span>';
    } else {
      statusBadge.className = "status-badge inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-body text-label-md shrink-0";
      statusIcon.textContent = "schedule";
      card.querySelector("[data-field='status']").textContent = "Pending";
      card.querySelector(".checkin-time").textContent = "Awaiting arrival";
    }

    passesGrid.append(fragment);
  });

  updateStatsAndFilter();
}

function showStudentPass(snapshot) {
  const student = snapshot.data();
  registrationView.hidden = true;
  studentPass.hidden = false;
  studentPass.querySelector("[data-student-field='name']").textContent = student.name || "";
  studentPass.querySelector("[data-student-field='rollNumber']").textContent = student.rollNumber || "";
  studentPass.querySelector("[data-student-field='branch']").textContent = student.branch || "";
  studentPass.querySelector("[data-student-field='email']").textContent = student.email || "";

  const checkedIn = student.status === "checked_in";
  studentPassStatus.textContent = checkedIn ? "Checked In" : "Registered";
  studentPassStatus.className = checkedIn
    ? "badge rounded-full px-3 py-1 bg-success-container text-on-success-container"
    : "badge rounded-full px-3 py-1 bg-secondary-container text-on-secondary-container";
}

function showStudentRegistration() {
  registrationView.hidden = false;
  studentPass.hidden = true;
  registrationInProgress = false;
  registrationSubmit.disabled = false;
}

function getProfileName(user) {
  const displayName = user.displayName?.trim();
  if (displayName) return displayName;

  const emailName = user.email?.split("@")[0] || "";
  return emailName.replace(/[._-]+/g, " ").replace(/\b\S/g, letter => letter.toUpperCase());
}

function watchStudent(user) {
  const studentRef = doc(db, "students", user.uid);
  registrationName.value = getProfileName(user);
  registrationEmail.value = user.email || "";
  registrationError.hidden = true;
  registrationError.textContent = "";
  registrationView.hidden = true;
  studentPass.hidden = true;
  setStatus("Checking your registration...");

  unsubscribeStudent = onSnapshot(studentRef, snapshot => {
    if (snapshot.exists()) {
      showStudentPass(snapshot);
      setStatus("Your digital pass is up to date.");
    } else {
      showStudentRegistration();
      setStatus("Complete the form to register for the event.");
    }
  }, error => {
    setStatus(`Could not load your registration: ${error.message}`);
  });
}

async function signIn() {
  signInButtons.forEach(button => {
    button.disabled = true;
  });
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    setStatus(`Sign-in failed: ${error.message}`);
  } finally {
    signInButtons.forEach(button => {
      button.disabled = false;
    });
  }
}

document.addEventListener("click", event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("[data-google-sign-in]");
  if (button) signIn();
});

logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    setStatus(`Sign-out failed: ${error.message}`);
  }
});

registrationForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser || registrationInProgress) return;

  const formData = new FormData(registrationForm);
  const name = registrationName.value.trim();
  const rollNumber = String(formData.get("rollNumber") || "").trim();
  const branch = String(formData.get("branch") || "");
  const email = currentUser.email;

  if (!name || !rollNumber || !branch || !email) {
    registrationError.textContent = "Complete all fields before submitting.";
    registrationError.hidden = false;
    return;
  }

  registrationInProgress = true;
  registrationSubmit.disabled = true;
  registrationError.hidden = true;
  try {
    await setDoc(doc(db, "students", currentUser.uid), {
      name,
      rollNumber,
      branch,
      email,
      status: "registered",
      createdAt: serverTimestamp()
    });
  } catch (error) {
    registrationError.textContent = `Registration failed: ${error.message}`;
    registrationError.hidden = false;
    registrationInProgress = false;
    registrationSubmit.disabled = false;
  }
});

passesGrid.addEventListener("click", async event => {
  const button = event.target.closest("[data-action='check-in']");
  if (!button) return;

  const card = button.closest(".pass-card");
  if (!card || card.dataset.status === "checked") return;

  button.disabled = true;
  try {
    await updateDoc(doc(db, "students", card.dataset.passId), {
      status: "checked_in",
      checkedInAt: serverTimestamp()
    });
  } catch (error) {
    setStatus(`Check-in failed: ${error.message}`);
    button.disabled = false;
  }
});

filterBtns.forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterBtns.forEach(filterButton => {
      const isCurrent = filterButton === button;
      filterButton.setAttribute("aria-pressed", String(isCurrent));
      filterButton.className = isCurrent
        ? "filter-btn px-3 py-1.5 rounded-sm bg-surface-container-lowest dark:bg-dark-surface-container-lowest text-on-surface dark:text-dark-on-surface border border-ink dark:border-dark-outline font-body text-label-md cursor-pointer"
        : "filter-btn px-3 py-1.5 rounded-sm text-on-surface-variant dark:text-dark-on-surface-variant hover:text-on-surface font-body text-label-md cursor-pointer";
    });
    updateStatsAndFilter();
  });
});

searchInput.addEventListener("input", updateStatsAndFilter);

onAuthStateChanged(auth, async user => {
  const revision = ++authRevision;
  unsubscribeStudents();
  unsubscribeStudent();
  students = [];
  currentUser = user;
  renderStudents();
  landingPage.hidden = Boolean(user);
  organizerDashboard.hidden = true;
  studentDashboard.hidden = true;
  loginBtn.hidden = Boolean(user);
  logoutBtn.hidden = !user;

  if (!user) {
    setStatus("Sign in with Google to register or view your pass.");
    return;
  }

  if (!user.email) {
    setStatus("Your Google account does not have an email address.");
    return;
  }

  try {
    const organizer = await getDoc(doc(db, "organizers", user.email));
    if (revision !== authRevision) return;

    if (organizer.exists()) {
      organizerDashboard.hidden = false;
      setStatus(`Organizer signed in as ${user.email}`);
      unsubscribeStudents = onSnapshot(collection(db, "students"), snapshot => {
        students = snapshot.docs.map(studentDoc => ({
          id: studentDoc.id,
          ...studentDoc.data()
        }));
        renderStudents();
      }, error => {
        setStatus(`Could not load student passes: ${error.message}`);
      });
      return;
    }

    studentDashboard.hidden = false;
    setStatus(`Signed in as ${user.email}`);
    watchStudent(user);
  } catch (error) {
    if (revision === authRevision) {
      setStatus(`Could not verify account access: ${error.message}`);
    }
  }
});

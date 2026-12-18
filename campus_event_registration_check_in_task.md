# Cloud Task: Campus Event Registration & Check-In System

## 🎯 Goal
Build and deploy a **single-page web application (SPA)** for campus event registration and organizer check-in using **Firebase** in the backend.

> **⚠️ Important Note:** Make sure to stick to the **Firebase Spark Plan (Free Tier)** and do not set up a billing account.

---

## ✨ Core Features

Your application must include the following three core features:

### 1. Google Sign-In
* Students must log in with their Google account before registering or accessing the event dashboard.
* Use **Firebase Authentication** (Google Provider).

### 2. Student Registration & Digital Pass
* **New Users:** Fill out a simple registration form and submit it **once**. Required fields:
  * Name
  * Roll Number
  * Branch
  * Email
* **Returning Users:** Cannot register again. Instead, they see their **Digital Event Pass** displaying:
  * Their registered details
  * Live entry status (`Registered` or `Checked In`) powered by **Cloud Firestore** real-time listeners.

### 3. Organizer Check-In Dashboard
* Restricted access: **Only designated organizer email accounts** can view the organizer section on the same page.
* Organizers must be able to:
  * View **live attendance counts** (Total Registered vs. Total Checked In).
  * **Search attendees** by name or roll number.
  * Click a **"Mark Checked In"** button when a student arrives at the venue (updating the student's status in real-time).

---

## 💡 Bonus Ideas (Optional)
All examples provided are just for inspiration. You are free to add your own features using other free-tier Firebase services, such as:
* Generating a QR code on the student's Digital Pass for faster check-in.
* Filtering attendees by Branch or Check-In status in the organizer view.
* Exporting the attendee list as a CSV file.

---

## 🔗 Reference Links & Examples
* **Demo Project:** [Event Check-In Live Demo](https://event-check-in-7225f.web.app/) *(For inspiration; you do not need to replicate it exactly)*
* **Demo Video:** `Cloud task demo video.webm` *(Check the task announcement to see the organizer section in action)*

---

## 📚 Learning Resources
If you are new to Firebase, check out these resources to get started:
* **YouTube Tutorial:** *Firebase Tutorial For Beginners 2026 | What Is Firebase? | Firebase Basics | Simplilearn*
* **Official Documentation:** [Firebase Build Products Documentation](https://firebase.google.com/products-build)

---

## 📅 Deadline & Submission
* **Deadline:** December 19, 2026
* **Submission Form:** [Submit Your Task Here](https://forms.gle/zfEp3QMT2eKhXeah7)
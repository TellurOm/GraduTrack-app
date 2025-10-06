// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBcabAOfahLLViimgqxxc5mqa-GtQxLI_4",
  authDomain: "gradutrack-app.firebaseapp.com",
  databaseURL: "https://gradutrack-app-default-rtdb.firebaseio.com",
  projectId: "gradutrack-app",
  storageBucket: "gradutrack-app.appspot.com",
  messagingSenderId: "859191098511",
  appId: "1:859191098511:web:2ac4dc93c4fc44599984fa",
  measurementId: "G-EWQE6Z213R"
};

// Initialize Firebase using the global 'firebase' object from the scripts in index.html
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

document.addEventListener('DOMContentLoaded', () => {
    const studentIdInput = document.getElementById('studentId');
    const courseCodeInput = document.getElementById('courseCode');
    const addCourseBtn = document.getElementById('addCourseBtn');
    const getRecsBtn = document.getElementById('getRecsBtn');
    const resultsDiv = document.getElementById('results');
    const liveCounter = document.getElementById('live-counter');

    const API_BASE_URL = 'http://localhost:3000/api/students';

    // Firebase real-time listener
    const metricsRef = database.ref('metrics/studentLookups');
    metricsRef.on('value', (snapshot) => {
        const count = snapshot.val() || 0;
        liveCounter.textContent = count;
    });

    // Event listener for the "Add Course" button
    addCourseBtn.addEventListener('click', async () => {
        const studentId = studentIdInput.value.trim();
        const courseCode = courseCodeInput.value.trim();

        if (!studentId || !courseCode) {
            alert('Please enter both Student ID and Course Code.');
            return;
        }

        // Write to Firebase RTDB: store the course under the student's record
        try {
            await database.ref(`students/${studentId}/courses`).push(courseCode);
        } catch (firebaseError) {
            alert('Failed to write to Firebase: ' + firebaseError.message);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/${studentId}/courses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ courseCode: courseCode }),
            });

            if (!response.ok) throw new Error('Failed to add course.');
            const data = await response.json();
            alert(`Successfully added ${courseCode} for student ${data.studentId}!`);
            courseCodeInput.value = '';
        } catch (error) {
            alert(error.message);
        }
    });

    // Event listener for the "Get Recommendations" button
    getRecsBtn.addEventListener('click', async () => {
        const studentId = studentIdInput.value.trim();
        if (!studentId) {
            alert('Please enter a Student ID.');
            return;
        }

        // Fetch courses from MongoDB (via backend API)
        try {
            const response = await fetch(`${API_BASE_URL}/${studentId}/recommendations`);
            if (!response.ok) throw new Error('Failed to get recommendations.');
            const data = await response.json();
            
            if (data.recommendations && data.recommendations.length > 0) {
                resultsDiv.innerHTML = `<h3>Recommended Courses:</h3><ul>${data.recommendations.map(c => `<li>${c}</li>`).join('')}</ul>`;
            } else {
                resultsDiv.innerHTML = '<p>No recommendations available.</p>';
            }
        } catch (error) {
            alert(error.message);
        }

        // Optionally: Fetch and log courses from Firebase RTDB for debugging/demo
        try {
            const coursesSnap = await database.ref(`students/${studentId}/courses`).once('value');
            const firebaseCourses = [];
            coursesSnap.forEach(child => firebaseCourses.push(child.val()));
            console.log('Courses in Firebase for this student:', firebaseCourses);
        } catch (firebaseError) {
            console.warn('Could not fetch from Firebase:', firebaseError.message);
        }
    });
});
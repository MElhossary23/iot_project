const firebaseConfig = {
  apiKey: "AIzaSyDXbEymKdMYwJ9lwhIPZ7rmpw0hsIM_GO0",
  authDomain: "esp32-63b8b.firebaseapp.com",
  databaseURL:
    "https://esp32-63b8b-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "esp32-63b8b",
  storageBucket: "esp32-63b8b.firebasestorage.app",
  messagingSenderId: "1048899777988",
  appId: "1:1048899777988:web:e5ed824a8b7285ccf6a091",
};

firebase.initializeApp(firebaseConfig);

const allowedEmail = "elhosary@gmail.com";
const allowedPassword = "elhosary";

const loginForm = document.getElementById("loginForm");
const dashboard = document.getElementById("dashboard");
const loginBtn = document.getElementById("loginBtn");

loginBtn.addEventListener("click", () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    alert("Please enter email and password.");
    return;
  }

  if (email === allowedEmail && password === allowedPassword) {
    firebase
      .auth()
      .signInWithEmailAndPassword(email, password)
      .then((userCredential) => {
        console.log("Signed in as", userCredential.user.email);
        loginForm.style.display = "none";
        dashboard.style.display = "block";
        startRelayControl();
      })
      .catch((error) => {
        alert("Firebase login failed: " + error.message);
      });
  } else {
    alert("Invalid email or password.");
  }
});

function startRelayControl() {
  const db = firebase.database();

  const relays = [
    { id: 1, path: "relay1" },
    { id: 2, path: "relay2" },
    { id: 3, path: "relay3" },
    { id: 4, path: "relay4" },
  ];

  relays.forEach((relay) => {
    const statusText = document.getElementById(`status${relay.id}`);
    const toggleButton = document.getElementById(`btn${relay.id}`);
    const relayRef = db.ref("/" + relay.path);

    relayRef.on("value", (snapshot) => {
      const state = snapshot.val();
      statusText.innerText = state ? "ON" : "OFF";
      toggleButton.style.backgroundColor = state ? "green" : "red";
    });

    toggleButton.onclick = () => {
      relayRef.get().then((snap) => {
        relayRef.set(!snap.val());
      });
    };
  });
const tempRef = db.ref("/temperature");
const tempValueSpan = document.getElementById("tempValue");

tempRef.on("value", (snapshot) => {
  const temp = snapshot.val();
  if (temp !== null) {
    tempValueSpan.innerText = temp.toFixed(1);
  }
});

  document.getElementById("allOffBtn").onclick = () => {
    relays.forEach((relay) => {
      db.ref("/" + relay.path).set(false);
    });
  };
}

document.getElementById("logoutBtn").onclick = () => {
  firebase
    .auth()
    .signOut()
    .then(() => {
      dashboard.style.display = "none";
      loginForm.style.display = "block";
      document.getElementById("email").value = "";
      document.getElementById("password").value = "";
    })
    .catch((error) => {
      alert("Logout failed: " + error.message);
    });
};


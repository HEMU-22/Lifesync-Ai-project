const API = "http://localhost:5000";

// Login
async function login() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (!email || !password) {
        alert("Please fill all fields");
        return;
    }

    try {

        const res = await fetch(API + "/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await res.json();

        if (data.success) {

            localStorage.setItem("token", data.token);

            alert("Login Successful ✅");

            window.location.href = "dashboard.html";

        } else {

            alert(data.message);

        }

    } catch (err) {

        alert("Server Error");

    }

}
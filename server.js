const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));


// ===============================
// FILE STORAGE
// ===============================

const usersFile = path.join(__dirname, "users.json");
const enquiriesFile = path.join(__dirname, "enquiries.json");


// Create files if they don't exist
if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, "[]");
}

if (!fs.existsSync(enquiriesFile)) {
    fs.writeFileSync(enquiriesFile, "[]");
}


// Read users
function getUsers() {
    try {
        return JSON.parse(fs.readFileSync(usersFile, "utf8"));
    } catch (error) {
        return [];
    }
}


// Save users
function saveUsers(users) {
    fs.writeFileSync(
        usersFile,
        JSON.stringify(users, null, 2)
    );
}


// Read enquiries
function getEnquiries() {
    try {
        return JSON.parse(
            fs.readFileSync(enquiriesFile, "utf8")
        );
    } catch (error) {
        return [];
    }
}


// Save enquiries
function saveEnquiries(enquiries) {
    fs.writeFileSync(
        enquiriesFile,
        JSON.stringify(enquiries, null, 2)
    );
}


// ===============================
// HOME
// ===============================

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Login.html")
    );
});


// ===============================
// REGISTER
// ===============================

app.post("/api/register", (req, res) => {

    const { name, phone, password } = req.body;

    if (!name || !phone || !password) {
        return res.status(400).json({
            message: "Please fill all fields."
        });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        return res.status(400).json({
            message: "Please enter a valid 10-digit mobile number."
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: "Password must contain at least 6 characters."
        });
    }

    const users = getUsers();

    // Check existing mobile number
    const existingUser = users.find(
        user => user.phone === phone
    );

    if (existingUser) {
        return res.status(409).json({
            message: "Mobile number already registered."
        });
    }


    // Hash password
    const hashedPassword = crypto
        .createHash("sha256")
        .update(password)
        .digest("hex");


    const newUser = {
        id: users.length + 1,
        name: name,
        phone: phone,
        password: hashedPassword,
        createdAt: new Date().toISOString()
    };


    users.push(newUser);

    saveUsers(users);


    console.log("New customer registered:", {
        id: newUser.id,
        name: newUser.name,
        phone: newUser.phone
    });


    res.status(201).json({
        success: true,
        message: "Account created successfully!",
        user: {
            id: newUser.id,
            name: newUser.name,
            phone: newUser.phone
        }
    });

});


// ===============================
// LOGIN
// ===============================

app.post("/api/login", (req, res) => {

    const { phone, password } = req.body;

    if (!phone || !password) {
        return res.status(400).json({
            message: "Please enter mobile number and password."
        });
    }


    const users = getUsers();


    const user = users.find(
        user => user.phone === phone
    );


    if (!user) {
        return res.status(401).json({
            message: "Mobile number not registered."
        });
    }


    const hashedPassword = crypto
        .createHash("sha256")
        .update(password)
        .digest("hex");


    if (user.password !== hashedPassword) {
        return res.status(401).json({
            message: "Incorrect password."
        });
    }


    console.log("Customer logged in:", {
        name: user.name,
        phone: user.phone
    });


    res.json({
        success: true,
        message: "Login successful!",
        user: {
            id: user.id,
            name: user.name,
            phone: user.phone
        }
    });

});


// ===============================
// ENQUIRIES
// ===============================

app.post("/api/enquiries", (req, res) => {

    const enquiries = getEnquiries();

    const enquiry = {
        id: enquiries.length + 1,
        ...req.body,
        date: new Date().toLocaleString()
    };


    enquiries.push(enquiry);

    saveEnquiries(enquiries);


    console.log("New enquiry:", enquiry);


    res.json({
        success: true,
        message: "Enquiry submitted successfully!",
        enquiry: enquiry
    });

});


// Get enquiries
app.get("/api/enquiries", (req, res) => {

    const enquiries = getEnquiries();

    res.json(enquiries);

});


// ===============================
// GET CUSTOMERS
// ===============================

app.get("/api/users", (req, res) => {

    const users = getUsers();

    // Don't send passwords
    const safeUsers = users.map(user => ({
        id: user.id,
        name: user.name,
        phone: user.phone,
        createdAt: user.createdAt
    }));

    res.json(safeUsers);

});


// ===============================
// START SERVER
// ===============================

app.listen(PORT, () => {

    console.log(
        `Server running on port ${PORT}`
    );

});

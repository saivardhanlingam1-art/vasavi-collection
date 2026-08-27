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


// Read JSON file
function readData(file) {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (error) {
        return [];
    }
}


// Write JSON file
function writeData(file, data) {
    fs.writeFileSync(
        file,
        JSON.stringify(data, null, 2)
    );
}


// Password hash
function hashPassword(password) {

    return crypto
        .createHash("sha256")
        .update(password)
        .digest("hex");

}


// ===============================
// HOME
// ===============================

app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "Index.html")
    );

});


// ===============================
// REGISTER
// ===============================

app.post("/api/register", (req, res) => {

    const {
        name,
        phone,
        password
    } = req.body;


    // Validation
    if (!name || !phone || !password) {

        return res.status(400).json({
            message: "All fields are required."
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


    let users = readData(usersFile);


    // Check existing user
    const existingUser =
        users.find(user => user.phone === phone);


    if (existingUser) {

        return res.status(409).json({
            message: "This mobile number is already registered."
        });

    }


    // Create user
    const newUser = {

        id: users.length + 1,

        name: name,

        phone: phone,

        password: hashPassword(password),

        createdAt: new Date().toISOString()

    };


    users.push(newUser);

    writeData(usersFile, users);


    console.log(
        "New customer registered:",
        phone
    );


    res.status(201).json({

        success: true,

        message: "Account created successfully.",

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

    const {
        phone,
        password
    } = req.body;


    if (!phone || !password) {

        return res.status(400).json({
            message: "Mobile number and password are required."
        });

    }


    const users = readData(usersFile);


    const user = users.find(
        user =>
            user.phone === phone &&
            user.password === hashPassword(password)
    );


    if (!user) {

        return res.status(401).json({

            message:
                "Invalid mobile number or password."

        });

    }


    console.log(
        "Customer logged in:",
        phone
    );


    res.json({

        success: true,

        message: "Login successful.",

        user: {

            id: user.id,

            name: user.name,

            phone: user.phone

        }

    });

});


// ===============================
// CREATE ENQUIRY
// ===============================

app.post("/api/enquiries", (req, res) => {

    const enquiry = req.body;


    if (
        !enquiry.name ||
        !enquiry.phone ||
        !enquiry.product
    ) {

        return res.status(400).json({

            message:
                "Name, phone and product are required."

        });

    }


    let enquiries =
        readData(enquiriesFile);


    const newEnquiry = {

        id: enquiries.length + 1,

        name: enquiry.name,

        phone: enquiry.phone,

        product: enquiry.product,

        quantity: enquiry.quantity || 1,

        message: enquiry.message || "",

        date: new Date().toLocaleString()

    };


    enquiries.push(newEnquiry);

    writeData(
        enquiriesFile,
        enquiries
    );


    console.log(
        "New enquiry:",
        newEnquiry
    );


    res.json({

        success: true,

        message:
            "Enquiry submitted successfully!",

        enquiry: newEnquiry

    });

});


// ===============================
// GET ENQUIRIES
// ===============================

app.get("/api/enquiries", (req, res) => {

    const enquiries =
        readData(enquiriesFile);


    res.json(enquiries);

});


// ===============================
// DELETE ENQUIRY
// ===============================

app.delete("/api/enquiries/:id", (req, res) => {

    let enquiries =
        readData(enquiriesFile);


    const id =
        parseInt(req.params.id);


    const oldLength =
        enquiries.length;


    enquiries =
        enquiries.filter(
            enquiry => enquiry.id !== id
        );


    if (enquiries.length === oldLength) {

        return res.status(404).json({

            message:
                "Enquiry not found."

        });

    }


    writeData(
        enquiriesFile,
        enquiries
    );


    res.json({

        success: true,

        message:
            "Enquiry deleted successfully."

    });

});


// ===============================
// START SERVER
// ===============================

app.listen(PORT, () => {

    console.log(
        `Server running on port ${PORT}`
    );

});

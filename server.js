const express = require("express");
const path = require("path");

const app = express();

const PORT = 3000;

app.use(express.json());

// HTML files serve cheyyadaniki
app.use(express.static(__dirname));


// Home
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "Index.html"));
});


// Enquiry page
app.get("/Enquiry.html", (req, res) => {
    res.sendFile(path.join(__dirname, "Enquiry.html"));
});


// Temporary enquiries storage
let enquiries = [];


// Receive enquiry
app.post("/api/enquiries", (req, res) => {

    const enquiry = req.body;

    enquiry.id = enquiries.length + 1;
    enquiry.date = new Date().toLocaleString();

    enquiries.push(enquiry);

    console.log("New Enquiry:", enquiry);

    res.json({
        success: true,
        message: "Enquiry submitted successfully!",
        enquiry: enquiry
    });
});


// Get enquiries
app.get("/api/enquiries", (req, res) => {

    res.json(enquiries);

});


// Start server
app.listen(PORT, () => {

    console.log(
        `Server running at http://localhost:${PORT}`
    );

});
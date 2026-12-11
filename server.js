require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const userRoute = require("./routes/userRoute");
const app = express();
app.use(express.json());
app.get("/health", (req, res) => {
    const dbStates=["disconnected", "connected", "connecting", "diconnecting"];
    res.status(200).json({
        status :"OK" ,
        uptime:`${process.uptime().tofixed(0)}s`,
        database : dbStates[mongoose.connection.readyState],
        timestamp: new Date().toISOString(),
    });
});
app.use("/api/users", userRoute);
app.use(notFound);
app.use(errorHandler);
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
    app.listen(PORT,()=> console.log(`Server running on mongodb://localhost:27017`));
});


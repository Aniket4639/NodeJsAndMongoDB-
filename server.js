const app = require('./app');
const mongoose = require("mongoose");

const startServer = async () => {
  try {
    const a = await mongoose.connect(process.env.MONGO_URI, {
      //dbName: it will access only this database, if not available in cluster, it will create
      //autoSelectFamily: Forces Node.js to use IPv4 instead of IPv6, if 0.0.0.0/0 then no need
      dbName: "NodeJS1",
      autoSelectFamily: false,
    });
    app.listen(3000, () => {
      console.log("🚀 Server running on port 3000");
    });
  } catch (err) {
    console.error("❌ Failed to connect to DB:", err);
    process.exit(1);
  }
  // console.log("process.argv", process.argv); for testing and handing globaly project : node index.js rttu serty
};
startServer();

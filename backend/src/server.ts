import http from "http";
import app from "./app";
import { connectDB } from "./config/db";
import { initSocket } from "./sockets";
 
const PORT = process.env.BACKEND_PORT;

async function startServer() {
  await connectDB();

  const server = http.createServer(app);
  
  initSocket(server);

  server.listen(PORT, () => {
    console.log(`Server up na porta ${PORT}`);
  });
}

startServer();

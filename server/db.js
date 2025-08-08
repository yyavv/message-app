import { Client } from "pg";
import dotenv from "dotenv";

dotenv.config();

const client = new Client({
  host: process.env.db_host,
  port: process.env.db_port,
  user: process.env.db_user,
  password: process.env.db_password,
  database: process.env.db_database_name,
});

const connectDB = async () => {
  try {
    await client.connect();
    console.log("DB connected successfully.");
  } catch (e) {
    console.error(`Error connecting DB: ${e}`);
  }
};

export { client, connectDB };

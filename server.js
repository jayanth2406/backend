import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcrypt";
import dotenv from "dotenv"
dotenv.config()

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URL)
app.listen(process.env.PORT, () => {
  console.log("Server Started");
});

const userSchema = mongoose.Schema({
  username: String,
  email: String,
  password: String,
  frndreq: [],
});

const userModel = mongoose.model("User", userSchema);

app.post("/users/register", async (req, res) => {
  try {
    const hashpswd = await bcrypt.hash(req.body.password, 10);
    req.body.password = hashpswd;
    const user = await userModel.create(req.body);

    res.json({
      success: true,
      user: user,
    });
  } catch (err) {
    res.json({
      success: false,
      message: "not registered",
    });
  }
});

app.post("/users/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email });

  if (user) {
    const chkpswd = await bcrypt.compare(password, user.password);
    if (chkpswd) {
      res.json({
        success: true,
        user: user,
      });
    } else {
      res.json({
        success: false,
        message: "invalid password",
      });
    }
  } else {
    res.json({
      success: false,
      message: "User Not Found",
    });
  }
});

app.get("/users", async (req, res) => {
  const users = await userModel.find();

  res.json(users);
});

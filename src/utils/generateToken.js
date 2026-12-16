import jwt from "jsonwebtoken";
import { env } from "../config/environment.js";

export function generateToken(user) {
  return jwt.sign(
    { id: user._id.toString(), rol: user.rol },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

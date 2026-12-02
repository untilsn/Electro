import jwt from "jsonwebtoken";
import config from "../config/env.config.js";

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      role: user.role,
    },
    config.ACCESS_TOKEN_SECRET,
    {
      expiresIn: config.ACCESS_TOKEN_EXPIRES_IN || "15m",
    },
  );
};

export const generateRefreshToken = (user, extraPayload = {}) => {
  return jwt.sign(
    {
      _id: user._id,
      role: user.role,
      ...extraPayload,
    },
    config.REFRESH_TOKEN_SECRET,
    {
      expiresIn: config.REFRESH_TOKEN_EXPIRES_IN || "7d",
    },
  );
};

export const generateActionToken = (user, type, extraPayload = {}) => {
  return jwt.sign(
    {
      _id: user._id,
      type,
      ...extraPayload,
    },
    config.ACTION_TOKEN_SECRET,
    {
      expiresIn: "10m",
    },
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, config.ACCESS_TOKEN_SECRET);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, config.REFRESH_TOKEN_SECRET);
};

export const verifyActionToken = (token) => {
  return jwt.verify(token, config.ACTION_TOKEN_SECRET);
};

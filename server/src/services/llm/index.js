import config from "../../config/env.config.js";
import { anthropicProvider } from "./anthropic.provider.js";
import { geminiProvider } from "./gemini.provider.js";

const PROVIDERS = { gemini: geminiProvider, anthropic: anthropicProvider };

/** Nhà cung cấp AI đang dùng, chọn bằng CHATBOT_PROVIDER trong .env */
export const getProvider = () => PROVIDERS[config.CHATBOT_PROVIDER];

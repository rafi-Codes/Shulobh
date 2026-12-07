import { getRequestConfig } from "next-intl/server";
import bn from "@/messages/bn.json";

export default getRequestConfig(async () => ({
  locale: "bn",
  timeZone: "Asia/Dhaka",
  messages: bn,
}));

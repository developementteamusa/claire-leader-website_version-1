import QRCode from "qrcode";
import fs from "node:fs/promises";
export const demoQrText = {
  zelle: "DEMO ONLY - ZELLE PAYMENT NOT CONFIGURED - DO NOT SEND MONEY",
  cashapp: "DEMO ONLY - CASH APP PAYMENT NOT CONFIGURED - DO NOT SEND MONEY",
};
await fs.mkdir("public/images/payment", { recursive: true });
for (const [key, value] of Object.entries(demoQrText))
  await QRCode.toFile("public/images/payment/" + key + "-demo-qr.png", value, {
    width: 320,
    errorCorrectionLevel: "M",
    margin: 4,
  });

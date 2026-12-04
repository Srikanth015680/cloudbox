
import crypto from "crypto";

export const generateAPIKey = (type = "secret") => {
    const prefix = type === "public" ? "cb_public_" : "cb_secret_";

    const randomKey = crypto.randomBytes(32).toString("hex");

    return `${prefix}${randomKey}`;
};

export default generateAPIKey;

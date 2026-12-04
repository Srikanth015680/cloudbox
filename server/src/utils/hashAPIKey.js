
import crypto from "crypto";

const hashAPIKey = (apiKey) => {
    return crypto
        .createHash("sha256")
        .update(apiKey)
        .digest("hex");
};

export default hashAPIKey;


const logger = {
    info: (message) => {
        console.log(`[INFO] ${new Date().toISOString()} - ${message}`);
    },

    success: (message) => {
        console.log(`[SUCCESS] ${new Date().toISOString()} - ${message}`);
    },

    warn: (message) => {
        console.warn(`[WARNING] ${new Date().toISOString()} - ${message}`);
    },

    error: (message) => {
        console.error(`[ERROR] ${new Date().toISOString()} - ${message}`);
    }
};

export default logger;

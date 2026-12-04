
const errorHandler = (err, req, res, next) => {
    console.error("Error:", err);

    const statusCode = err.statusCode || err.status || 500;

    const response = {
        success: false,
        message: statusCode >= 500
            ? "Internal server error"
            : err.message || "Something went wrong"
    };

    if (err.errors) {
        response.errors = err.errors;
    }

    res.status(statusCode).json(response);
};

export default errorHandler;

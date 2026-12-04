
const validate = (schema) => {
    return (req, res, next) => {
        try {
            const result = schema.safeParse({
                body: req.body,
                query: req.query,
                params: req.params
            });

            if (!result.success) {
                const errors = result.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message
                }));

                return res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    errors
                });
            }

            req.body = result.data.body;

            // Express 5: req.query is read-only.
            // Do not assign result.data.query or result.data.params.

            next();

        } catch (error) {
            next(error);
        }
    };
};

export default validate;

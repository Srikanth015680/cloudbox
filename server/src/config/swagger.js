
import swaggerJsdoc from "swagger-jsdoc";
import path from "path";
import { fileURLToPath } from "url";

// Get the current folder path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "CloudBox API",
            version: "1.0.0",
            description: "API documentation for the CloudBox object storage and media management platform"
        },

        servers: [
            {
                url: "http://localhost:5000",
                description: "Development server"
            }
        ],

        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                },

                ApiKeyAuth: {
                    type: "apiKey",
                    in: "header",
                    name: "x-api-key"
                }
            }
        }
    },

    // Find Swagger comments in our route files
    apis: [
        path.join(__dirname, "../routes/*.js"),
        path.join(__dirname, "../routes/**/*.js")
    ]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;


import {
    DEFAULT_PAGE,
    DEFAULT_LIMIT,
    MAX_LIMIT
} from "../config/constants.js";

// Get page number, limit and skip value
const getPagination = (query) => {
    let page = Number(query.page) || DEFAULT_PAGE;
    let limit = Number(query.limit) || DEFAULT_LIMIT;

    // Page should not be less than 1
    if (page < 1) {
        page = 1;
    }

    // Limit should be between 1 and 100
    if (limit < 1) {
        limit = 1;
    }

    if (limit > MAX_LIMIT) {
        limit = MAX_LIMIT;
    }

    // Calculate how many records to skip
    const skip = (page - 1) * limit;

    return {
        page,
        limit,
        skip
    };
};

// Create pagination information for API response
export const createPaginationResult = (totalItems, page, limit) => {
    const totalPages = Math.ceil(totalItems / limit);

    return {
        totalItems,
        currentPage: page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
    };
};

export default getPagination;

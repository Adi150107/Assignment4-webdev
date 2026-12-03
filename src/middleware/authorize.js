import { HttpError } from "./errorHandler.js";

/**
 * Restricts route access to users matching one of the permitted roles.
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.currentUser || !allowedRoles.includes(req.currentUser.role)) {
      return next(new HttpError(403, "Forbidden: insufficient role permissions."));
    }
    next();
  };
}

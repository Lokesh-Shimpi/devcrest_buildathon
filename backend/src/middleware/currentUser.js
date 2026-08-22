/**
 * The frontend currently has no auth flow wired up, so every request is
 * treated as belonging to a single demo user by default. If/when the team
 * adds real auth, send an `x-user-id` header (or a Bearer token that your
 * auth middleware decodes into req.userId before this runs) and everything
 * downstream (tasks, pet, achievements) already works per-user.
 */
export const DEMO_USER_ID = "demo-user";

export function currentUser(req, res, next) {
  req.userId = req.userId || req.headers["x-user-id"] || DEMO_USER_ID;
  next();
}

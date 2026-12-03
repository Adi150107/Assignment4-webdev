import User from "../models/user.model.js";
import Note from "../models/note.model.js";

/**
 * Returns admin-only platform summary metrics.
 */
export async function getAdminDashboard(req, res) {
  const [totalUsers, totalNotes] = await Promise.all([
    User.countDocuments(),
    Note.countDocuments()
  ]);

  res.status(200).json({
    ok: true,
    message: "Admin control center access granted.",
    data: {
      admin: req.currentUser,
      metrics: {
        totalUsers,
        totalNotes
      }
    }
  });
}

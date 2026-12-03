import mongoose from "mongoose";
import Note from "../models/note.model.js";
import { HttpError } from "../middleware/errorHandler.js";

const UPDATABLE_FIELDS = ["title", "content", "category", "pinned"];

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, "Provided note ID is not valid.");
  }
}

/**
 * Creates a note owned by the currently authenticated user.
 */
export async function createNote(req, res) {
  const { title, content, category, pinned } = req.body;

  if (!title || !content) {
    throw new HttpError(400, "Both title and content are required.");
  }

  const note = await Note.create({
    title,
    content,
    category,
    pinned: Boolean(pinned),
    owner: req.currentUser._id
  });

  res.status(201).json({
    ok: true,
    message: "Note created.",
    data: { note }
  });
}

/**
 * Lists all notes belonging to the authenticated user, with optional category/pinned filters.
 */
export async function listNotes(req, res) {
  const filter = { owner: req.currentUser._id };

  if (req.query.category) {
    filter.category = String(req.query.category).trim();
  }
  if (req.query.pinned !== undefined) {
    filter.pinned = req.query.pinned === "true";
  }

  const notes = await Note.find(filter).sort({ pinned: -1, createdAt: -1 });

  res.status(200).json({
    ok: true,
    total: notes.length,
    data: { notes }
  });
}

/**
 * Retrieves a single note owned by the authenticated user.
 */
export async function getSingleNote(req, res) {
  assertValidId(req.params.id);

  const note = await Note.findOne({
    _id: req.params.id,
    owner: req.currentUser._id
  });

  if (!note) {
    throw new HttpError(404, "Note not found.");
  }

  res.status(200).json({
    ok: true,
    data: { note }
  });
}

/**
 * Updates allowed fields on a note owned by the authenticated user.
 */
export async function updateNote(req, res) {
  assertValidId(req.params.id);

  const updates = {};
  for (const field of UPDATABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new HttpError(400, "Provide at least one updatable field (title, content, category, pinned).");
  }

  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, owner: req.currentUser._id },
    updates,
    { new: true, runValidators: true }
  );

  if (!note) {
    throw new HttpError(404, "Note not found.");
  }

  res.status(200).json({
    ok: true,
    message: "Note updated.",
    data: { note }
  });
}

/**
 * Deletes a note owned by the authenticated user.
 */
export async function removeNote(req, res) {
  assertValidId(req.params.id);

  const deleted = await Note.findOneAndDelete({
    _id: req.params.id,
    owner: req.currentUser._id
  });

  if (!deleted) {
    throw new HttpError(404, "Note not found.");
  }

  res.status(200).json({
    ok: true,
    message: "Note deleted.",
    data: { id: deleted._id }
  });
}

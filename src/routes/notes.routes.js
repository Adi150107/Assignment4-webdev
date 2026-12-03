import { Router } from "express";
import {
  createNote,
  listNotes,
  getSingleNote,
  updateNote,
  removeNote
} from "../controllers/notes.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const notesRouter = Router();

notesRouter.use(authenticate);

notesRouter.route("/").post(createNote).get(listNotes);
notesRouter.route("/:id").get(getSingleNote).put(updateNote).patch(updateNote).delete(removeNote);

export default notesRouter;

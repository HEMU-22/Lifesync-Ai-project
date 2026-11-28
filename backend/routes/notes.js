const express = require("express");
const router = express.Router();
const Note = require("../models/Note");
const authMiddleware = require("../middleware/authMiddleware");

// GET /api/notes - fetch all notes for the logged in user
router.get("/", authMiddleware, async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.user.id }).sort({
      pinned: -1,
      createdAt: -1,
    });

    res.json({
      success: true,
      notes,
    });
  } catch (err) {
    console.error("Fetch notes error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch notes" });
  }
});

// POST /api/notes - create note
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, content, category, pinned, tags } = req.body;

    const note = await Note.create({
      userId: req.user.id,
      title: title && title.trim() ? title.trim() : "Untitled Note",
      content: content || "",
      category: category || "General",
      pinned: !!pinned,
      tags: Array.isArray(tags) ? tags : [],
    });

    res.status(201).json({
      success: true,
      message: "Note created successfully",
      note,
    });
  } catch (err) {
    console.error("Create note error:", err);
    res.status(500).json({ success: false, message: "Failed to create note" });
  }
});

// PUT /api/notes/:id - update note
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { title, content, category, pinned, tags } = req.body;

    const note = await Note.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found or unauthorized",
      });
    }

    if (title !== undefined) note.title = title.trim() || "Untitled Note";
    if (content !== undefined) note.content = content;
    if (category !== undefined) note.category = category;
    if (pinned !== undefined) note.pinned = !!pinned;
    if (tags !== undefined && Array.isArray(tags)) note.tags = tags;

    await note.save();

    res.json({
      success: true,
      message: "Note updated successfully",
      note,
    });
  } catch (err) {
    console.error("Update note error:", err);
    res.status(500).json({ success: false, message: "Failed to update note" });
  }
});

// DELETE /api/notes/:id - delete note
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deleted = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Note not found or unauthorized",
      });
    }

    res.json({
      success: true,
      message: "Note deleted successfully",
    });
  } catch (err) {
    console.error("Delete note error:", err);
    res.status(500).json({ success: false, message: "Failed to delete note" });
  }
});

module.exports = router;


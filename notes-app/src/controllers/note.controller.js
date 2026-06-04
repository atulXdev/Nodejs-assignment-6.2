const mongoose = require("mongoose");
const Note = require("../models/note.model");

const VALID_CATEGORIES = ["work", "personal", "study"];
const VALID_SORT_BY = [
  "title",
  "content",
  "category",
  "isPinned",
  "createdAt",
  "updatedAt"
];

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id) &&
  String(new mongoose.Types.ObjectId(id)) === id;

const isValidCategory = (category) => VALID_CATEGORIES.includes(category);

const parseBoolean = (value) => {
  if (value === "true" || value === true) return true;
  if (value === "false" || value === false) return false;
  return null;
};

const createNote = async (req, res) => {
  try {
    const { title, content, category, isPinned } = req.body;

    if (title === undefined || title === null || title === "") {
      return res.status(400).json({
        success: false,
        message: "Title is required",
        data: {}
      });
    }

    if (content === undefined || content === null || content === "") {
      return res.status(400).json({
        success: false,
        message: "Content is required",
        data: {}
      });
    }

    if (category !== undefined && !isValidCategory(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
        data: {}
      });
    }

    const note = await Note.create({ title, content, category, isPinned });

    return res.status(201).json({
      success: true,
      message: "Note created successfully",
      data: note
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const createBulkNotes = async (req, res) => {
  try {
    const { notes } = req.body;

    if (!Array.isArray(notes) || notes.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Notes array is required and cannot be empty",
        data: {}
      });
    }

    for (const note of notes) {
      if (
        note.title === undefined ||
        note.title === null ||
        note.title === ""
      ) {
        return res.status(400).json({
          success: false,
          message: "Title is required",
          data: {}
        });
      }
      if (
        note.content === undefined ||
        note.content === null ||
        note.content === ""
      ) {
        return res.status(400).json({
          success: false,
          message: "Content is required",
          data: {}
        });
      }
      if (note.category !== undefined && !isValidCategory(note.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
          data: {}
        });
      }
    }

    const createdNotes = await Note.insertMany(notes);

    return res.status(201).json({
      success: true,
      message: "Notes created successfully",
      data: createdNotes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find();
    return res.status(200).json({
      success: true,
      message: "Notes retrieved successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const getNoteById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
        data: {}
      });
    }

    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
        data: {}
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note retrieved successfully",
      data: note
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const replaceNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, isPinned } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
        data: {}
      });
    }

    if (title === undefined || title === null || title === "") {
      return res.status(400).json({
        success: false,
        message: "Title is required",
        data: {}
      });
    }

    if (content === undefined || content === null || content === "") {
      return res.status(400).json({
        success: false,
        message: "Content is required",
        data: {}
      });
    }

    if (category !== undefined && !isValidCategory(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
        data: {}
      });
    }

    const note = await Note.findByIdAndUpdate(
      id,
      {
        title,
        content,
        category: category !== undefined ? category : "personal",
        isPinned: isPinned !== undefined ? isPinned : false
      },
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
        data: {}
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note replaced successfully",
      data: note
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const updateNote = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
        data: {}
      });
    }

    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Request body cannot be empty",
        data: {}
      });
    }

    if (req.body.category !== undefined && !isValidCategory(req.body.category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
        data: {}
      });
    }

    const note = await Note.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
        data: {}
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note updated successfully",
      data: note
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
        data: {}
      });
    }

    const note = await Note.findByIdAndDelete(id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
        data: {}
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully",
      data: note
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const deleteBulkNotes = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Ids array is required and cannot be empty",
        data: {}
      });
    }

    for (const id of ids) {
      if (!isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid note ID",
          data: {}
        });
      }
    }

    const result = await Note.deleteMany({ _id: { $in: ids } });

    return res.status(200).json({
      success: true,
      message: "Notes deleted successfully",
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const getNotesByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    if (!isValidCategory(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
        data: {}
      });
    }

    const notes = await Note.find({ category });

    return res.status(200).json({
      success: true,
      message: "Notes retrieved successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const getNotesByStatus = async (req, res) => {
  try {
    const { isPinned } = req.params;
    const pinnedValue = parseBoolean(isPinned);

    if (pinnedValue === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid isPinned value",
        data: {}
      });
    }

    const notes = await Note.find({ isPinned: pinnedValue });

    return res.status(200).json({
      success: true,
      message: "Notes retrieved successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const getNoteSummary = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID",
        data: {}
      });
    }

    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
        data: {}
      });
    }

    const summary = {
      _id: note._id,
      title: note.title,
      category: note.category,
      isPinned: note.isPinned,
      contentPreview:
        note.content.length > 50
          ? note.content.substring(0, 50) + "..."
          : note.content,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt
    };

    return res.status(200).json({
      success: true,
      message: "Note summary retrieved successfully",
      data: summary
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const filterNotes = async (req, res) => {
  try {
    const { category, isPinned } = req.query;

    if (category === undefined && isPinned === undefined) {
      return res.status(400).json({
        success: false,
        message: "At least one query parameter (category or isPinned) is required",
        data: {}
      });
    }

    const filter = {};

    if (category !== undefined) {
      if (!isValidCategory(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category",
          data: {}
        });
      }
      filter.category = category;
    }

    if (isPinned !== undefined) {
      const pinnedValue = parseBoolean(isPinned);
      if (pinnedValue === null) {
        return res.status(400).json({
          success: false,
          message: "Invalid isPinned value",
          data: {}
        });
      }
      filter.isPinned = pinnedValue;
    }

    const notes = await Note.find(filter);

    return res.status(200).json({
      success: true,
      message: "Notes filtered successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const getPinnedNotes = async (req, res) => {
  try {
    const { isPinned } = req.query;

    if (isPinned === undefined) {
      return res.status(400).json({
        success: false,
        message: "isPinned query parameter is required",
        data: {}
      });
    }

    const pinnedValue = parseBoolean(isPinned);

    if (pinnedValue === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid isPinned value",
        data: {}
      });
    }

    const notes = await Note.find({ isPinned: pinnedValue });

    return res.status(200).json({
      success: true,
      message: "Pinned notes retrieved successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const filterByCategory = async (req, res) => {
  try {
    const { category } = req.query;

    if (category === undefined) {
      return res.status(400).json({
        success: false,
        message: "category query parameter is required",
        data: {}
      });
    }

    if (!isValidCategory(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
        data: {}
      });
    }

    const notes = await Note.find({ category });

    return res.status(200).json({
      success: true,
      message: "Notes filtered by category successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const filterByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (startDate === undefined || endDate === undefined) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate query parameters are required",
        data: {}
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format",
        data: {}
      });
    }

    end.setHours(23, 59, 59, 999);

    const notes = await Note.find({
      createdAt: { $gte: start, $lte: end }
    });

    return res.status(200).json({
      success: true,
      message: "Notes filtered by date range successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const paginateNotes = async (req, res) => {
  try {
    const { page, limit } = req.query;

    if (page === undefined || limit === undefined) {
      return res.status(400).json({
        success: false,
        message: "page and limit query parameters are required",
        data: {}
      });
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    if (isNaN(pageNum) || isNaN(limitNum) || pageNum < 1 || limitNum < 1) {
      return res.status(400).json({
        success: false,
        message: "page and limit must be positive numbers",
        data: {}
      });
    }

    const totalNotes = await Note.countDocuments();
    const notes = await Note.find()
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      message: "Notes paginated successfully",
      data: notes,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalNotes / limitNum) || 0,
        totalNotes,
        limit: limitNum
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const paginateByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page, limit } = req.query;

    if (!isValidCategory(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
        data: {}
      });
    }

    if (page === undefined || limit === undefined) {
      return res.status(400).json({
        success: false,
        message: "page and limit query parameters are required",
        data: {}
      });
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    if (isNaN(pageNum) || isNaN(limitNum) || pageNum < 1 || limitNum < 1) {
      return res.status(400).json({
        success: false,
        message: "page and limit must be positive numbers",
        data: {}
      });
    }

    const filter = { category };
    const totalNotes = await Note.countDocuments(filter);
    const notes = await Note.find(filter)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      message: "Notes paginated by category successfully",
      data: notes,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalNotes / limitNum) || 0,
        totalNotes,
        limit: limitNum,
        category
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const sortNotes = async (req, res) => {
  try {
    const { sortBy, order } = req.query;

    if (sortBy === undefined) {
      return res.status(400).json({
        success: false,
        message: "sortBy query parameter is required",
        data: {}
      });
    }

    if (!VALID_SORT_BY.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sortBy",
        data: {}
      });
    }

    if (order !== undefined && order !== "asc" && order !== "desc") {
      return res.status(400).json({
        success: false,
        message: "order must be asc or desc",
        data: {}
      });
    }

    const sortOrder = order === "desc" ? -1 : 1;

    const notes = await Note.find().sort({ [sortBy]: sortOrder });

    return res.status(200).json({
      success: true,
      message: "Notes sorted successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

const sortPinnedNotes = async (req, res) => {
  try {
    const { sortBy, order } = req.query;

    if (sortBy === undefined) {
      return res.status(400).json({
        success: false,
        message: "sortBy query parameter is required",
        data: {}
      });
    }

    if (!VALID_SORT_BY.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sortBy",
        data: {}
      });
    }

    if (order !== undefined && order !== "asc" && order !== "desc") {
      return res.status(400).json({
        success: false,
        message: "order must be asc or desc",
        data: {}
      });
    }

    const sortOrder = order === "desc" ? -1 : 1;

    const notes = await Note.find().sort({ isPinned: -1, [sortBy]: sortOrder });

    return res.status(200).json({
      success: true,
      message: "Pinned notes sorted successfully",
      count: notes.length,
      data: notes
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      data: {}
    });
  }
};

module.exports = {
  createNote,
  createBulkNotes,
  getAllNotes,
  getNoteById,
  replaceNote,
  updateNote,
  deleteNote,
  deleteBulkNotes,
  getNotesByCategory,
  getNotesByStatus,
  getNoteSummary,
  filterNotes,
  getPinnedNotes,
  filterByCategory,
  filterByDateRange,
  paginateNotes,
  paginateByCategory,
  sortNotes,
  sortPinnedNotes
};

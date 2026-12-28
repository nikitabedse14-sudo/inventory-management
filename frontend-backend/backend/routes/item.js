const { requireAuth, requireAdmin } = require("../middleware/auth");

// Saglyana (Admin, Staff, Student) items distil
router.get("/", requireAuth, async (req, res) => { /* existing GET */ });

// Fakt Admin la add karata yeil
router.post("/", requireAuth, requireAdmin, async (req, res) => { /* existing POST */ });

// Fakt Admin la edit karata yeil
router.put("/:id", requireAuth, requireAdmin, async (req, res) => { /* existing PUT */ });

// Fakt Admin la delete karata yeil
router.delete("/:id", requireAuth, requireAdmin, async (req, res) => { /* existing DELETE */ });
const { initDB } = require('../../../lib/db');
const { requireAuth } = require('../../../lib/auth');

export default requireAuth(function handler(req, res) {
  const { id } = req.query;
  const noteId = parseInt(id);
  const db = initDB();

  if (req.method === 'GET') {
    // Get specific note
    db.get(
      'SELECT * FROM notes WHERE id = ? AND tenant_id = ?',
      [noteId, req.user.tenant_id],
      (err, note) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to fetch note' });
        }
        if (!note) {
          return res.status(404).json({ error: 'Note not found' });
        }
        res.json(note);
      }
    );
  } else if (req.method === 'PUT') {
    // Update note
    const { title, content } = req.body;
    db.run(
      'UPDATE notes SET title = ?, content = ? WHERE id = ? AND tenant_id = ?',
      [title, content, noteId, req.user.tenant_id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to update note' });
        }
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Note not found' });
        }
        res.json({ id: noteId, title, content });
      }
    );
  } else if (req.method === 'DELETE') {
    // Delete note
    db.run(
      'DELETE FROM notes WHERE id = ? AND tenant_id = ?',
      [noteId, req.user.tenant_id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to delete note' });
        }
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Note not found' });
        }
        res.json({ message: 'Note deleted' });
      }
    );
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
});
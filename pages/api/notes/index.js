const { initDB } = require('../../../lib/db');
const { requireAuth } = require('../../../lib/auth');

export default requireAuth(function handler(req, res) {
  const db = initDB();

  if (req.method === 'GET') {
    // List all notes for current tenant
    db.all(
      'SELECT * FROM notes WHERE tenant_id = ? ORDER BY created_at DESC',
      [req.user.tenant_id],
      (err, notes) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to fetch notes' });
        }
        res.json(notes);
      }
    );
  } else if (req.method === 'POST') {
    // Create new note
    const { title, content } = req.body;

    // Check subscription limits
    db.get(
      'SELECT plan FROM tenants WHERE id = ?',
      [req.user.tenant_id],
      (err, tenant) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to check tenant' });
        }

        if (tenant.plan === 'free') {
          db.get(
            'SELECT COUNT(*) as count FROM notes WHERE tenant_id = ?',
            [req.user.tenant_id],
            (err, result) => {
              if (err) {
                return res.status(500).json({ error: 'Failed to count notes' });
              }

              if (result.count >= 3) {
                return res.status(403).json({ error: 'Note limit reached. Upgrade to Pro plan.' });
              }

              createNote();
            }
          );
        } else {
          createNote();
        }
      }
    );

    function createNote() {
      db.run(
        'INSERT INTO notes (title, content, tenant_id, user_id) VALUES (?, ?, ?, ?)',
        [title, content, req.user.tenant_id, req.user.id],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to create note' });
          }
          res.status(201).json({ id: this.lastID, title, content });
        }
      );
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
});
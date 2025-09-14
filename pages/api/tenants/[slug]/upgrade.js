const { initDB } = require('../../../../lib/db');
const { requireRole } = require('../../../../lib/auth');

export default requireRole('admin')(function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { slug } = req.query;
  const db = initDB();

  // Verify tenant belongs to user
  db.get(
    'SELECT * FROM tenants WHERE slug = ? AND id = ?',
    [slug, req.user.tenant_id],
    (err, tenant) => {
      if (err || !tenant) {
        return res.status(404).json({ error: 'Tenant not found' });
      }

      db.run(
        'UPDATE tenants SET plan = ? WHERE id = ?',
        ['pro', tenant.id],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to upgrade' });
          }
          res.json({ message: 'Tenant upgraded to Pro plan' });
        }
      );
    }
  );
});
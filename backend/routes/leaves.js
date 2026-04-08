import express from 'express';
import pool from '../config/db.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Apply for leave (Employee)
router.post('/', authenticate, async (req, res) => {
  try {
    const { type, start_date, end_date, reason } = req.body;
    const user_id = req.user.id;

    const [result] = await pool.query(
      'INSERT INTO leaves (user_id, type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)',
      [user_id, type, start_date, end_date, reason]
    );

    res.status(201).json({
      message: 'Leave application submitted',
      leave: {
        id: result.insertId,
        user_id,
        type,
        start_date,
        end_date,
        reason,
        status: 'PENDING'
      }
    });
  } catch (error) {
    console.error('Apply leave error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get my leaves (Employee)
router.get('/', authenticate, async (req, res) => {
  try {
    const [leaves] = await pool.query(
      `SELECT l.*, u.name as user_name, u.email as user_email 
       FROM leaves l 
       JOIN users u ON l.user_id = u.id 
       WHERE l.user_id = ? 
       ORDER BY l.created_at DESC`,
      [req.user.id]
    );
    res.json(leaves);
  } catch (error) {
    console.error('Get leaves error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all leaves (Admin only)
router.get('/all', authenticate, isAdmin, async (req, res) => {
  try {
    const [leaves] = await pool.query(
      `SELECT l.*, u.name as user_name, u.email as user_email 
       FROM leaves l 
       JOIN users u ON l.user_id = u.id 
       ORDER BY l.created_at DESC`
    );
    res.json(leaves);
  } catch (error) {
    console.error('Get all leaves error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update leave status (Admin only)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const leaveId = req.params.id;

    const [result] = await pool.query(
      'UPDATE leaves SET status = ? WHERE id = ?',
      [status, leaveId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    res.json({ message: `Leave ${status.toLowerCase()}` });
  } catch (error) {
    console.error('Update leave error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel leave (Employee - only if pending)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const leaveId = req.params.id;
    const userId = req.user.id;

    // Check if leave exists and belongs to user
    const [leaves] = await pool.query(
      'SELECT * FROM leaves WHERE id = ? AND user_id = ?',
      [leaveId, userId]
    );

    if (leaves.length === 0) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    if (leaves[0].status !== 'PENDING') {
      return res.status(400).json({ message: 'Can only cancel pending leaves' });
    }

    await pool.query('DELETE FROM leaves WHERE id = ?', [leaveId]);

    res.json({ message: 'Leave cancelled successfully' });
  } catch (error) {
    console.error('Cancel leave error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get leave stats
router.get('/stats', authenticate, async (req, res) => {
  try {
    let query;
    let params = [];

    if (req.user.role === 'ADMIN') {
      query = `
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved,
          SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected
        FROM leaves
      `;
    } else {
      query = `
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved,
          SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected
        FROM leaves
        WHERE user_id = ?
      `;
      params = [req.user.id];
    }

    const [stats] = await pool.query(query, params);
    res.json(stats[0]);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

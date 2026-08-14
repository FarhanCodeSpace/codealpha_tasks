import express from 'express';
import { query } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get comments for a task
router.get('/tasks/:taskId/comments', authenticateToken, async (req, res) => {
  try {
    const { taskId } = req.params;
    const commentsRes = await query(
      `SELECT tc.*, u.name as user_name, u.avatar_url as user_avatar
       FROM task_comments tc
       JOIN users u ON tc.user_id = u.id
       WHERE tc.task_id = $1
       ORDER BY tc.created_at ASC`,
      [taskId]
    );

    res.json({ comments: commentsRes.rows });
  } catch (err) {
    console.error('Fetch comments error:', err);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Add comment to a task
router.post('/tasks/:taskId/comments', authenticateToken, async (req, res) => {
  try {
    const { taskId } = req.params;
    const { comment } = req.body;

    if (!comment || !comment.trim()) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    await query(
      'INSERT INTO task_comments (task_id, user_id, comment) VALUES ($1, $2, $3)',
      [taskId, req.user.id, comment.trim()]
    );

    const newCommentRes = await query(
      `SELECT tc.*, u.name as user_name, u.avatar_url as user_avatar
       FROM task_comments tc
       JOIN users u ON tc.user_id = u.id
       WHERE tc.task_id = $1
       ORDER BY tc.id DESC LIMIT 1`,
      [taskId]
    );

    const newComment = newCommentRes.rows[0];

    // Get task details for notification
    const taskRes = await query('SELECT project_id, title, assignee_id, creator_id FROM tasks WHERE id = $1', [taskId]);
    if (taskRes.rows.length > 0) {
      const task = taskRes.rows[0];
      const notifyUserId = task.assignee_id && task.assignee_id !== req.user.id ? task.assignee_id : (task.creator_id !== req.user.id ? task.creator_id : null);

      if (notifyUserId) {
        await query(
          `INSERT INTO notifications (user_id, sender_id, type, title, content, link)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            notifyUserId,
            req.user.id,
            'comment_added',
            'New Comment on Task',
            `${req.user.name} commented on "${task.title}": "${comment.trim().slice(0, 40)}..."`,
            `/projects/${task.project_id}`
          ]
        );
      }
    }

    res.status(201).json({ comment: newComment });
  } catch (err) {
    console.error('Add comment error:', err);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Delete comment
router.delete('/comments/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM task_comments WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

export default router;

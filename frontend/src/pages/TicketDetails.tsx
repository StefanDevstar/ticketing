// src/components/TicketDetails.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTicketById, type Ticket as TicketType } from '../api/tickets';
import {
  getComments,
  addComment,
  deleteComment,
  type Comment as CommentType,
} from '../api/comments';
import { useAuth } from '../context/AuthContext';

const styles = {
  container: {
    padding: '20px',
    maxWidth: '800px',
    margin: '0 auto',
  },
  backButton: {
    padding: '8px 16px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginBottom: '20px',
  },
  ticketDetails: {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
    backgroundColor: 'white',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },
  ticketTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '10px',
  },
  ticketDescription: {
    fontSize: '16px',
    color: '#333',
    marginBottom: '15px',
  },
  statusBadge: {
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    textTransform: 'uppercase' as const,
    display: 'inline-block',
  },
  statusOpen: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  statusInProgress: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  statusClosed: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  commentsSection: {
    marginTop: '30px',
  },
  commentForm: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '10px',
    marginBottom: '20px',
    padding: '15px',
    border: '1px solid #eee',
    borderRadius: '8px',
    backgroundColor: '#f9f9f9',
  },
  commentInput: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '16px',
    minHeight: '60px',
    resize: 'vertical' as const,
  },
  commentButton: {
    padding: '10px 20px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  commentsList: {
    listStyle: 'none',
    padding: 0,
  },
  commentItem: {
    border: '1px solid #eee',
    borderRadius: '8px',
    padding: '15px',
    marginBottom: '10px',
    backgroundColor: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  commentText: {
    fontSize: '15px',
    marginBottom: '5px',
  },
  commentMeta: {
    fontSize: '12px',
    color: '#777',
  },
  deleteButton: {
    padding: '5px 10px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    marginLeft: '10px',
  },
};

export default function TicketDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token, isLoggedIn } = useAuth();

  const [ticket, setTicket] = useState<TicketType | null>(null);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDetails = async () => {
      if (!id) return;
      try {
        const ticketData = await getTicketById(id);
        setTicket(ticketData);
        const commentsData = await getComments(id);
        setComments(commentsData);
      } catch (error) {
        console.error('Failed to load ticket details or comments:', error);
        alert('Failed to load ticket details or comments');
      } finally {
        setLoading(false);
      }
    };

    if (isLoggedIn) {
      loadDetails();
    } else {
      navigate('/login');
    }
  }, [id, isLoggedIn, navigate]);

  const handleAddComment = async (e: React.FormEvent) => {
      e.preventDefault();
    if (!id || !newComment.trim()) return;

    try {
      const added = await addComment(id, { text: newComment });
      setComments(prev => [...prev, added]);
      setNewComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
      alert('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    try {
      await deleteComment(commentId);
      setComments(prev => prev.filter(c => c._id !== commentId));
    } catch (error) {
      console.error('Failed to delete comment:', error);
      alert('Failed to delete comment');
    }
  };

  const getStatusStyle = (status: TicketType['status']) => {
    switch (status) {
      case 'OPEN':
        return { ...styles.statusBadge, ...styles.statusOpen };
      case 'IN_PROGRESS':
        return { ...styles.statusBadge, ...styles.statusInProgress };
      case 'CLOSED':
        return { ...styles.statusBadge, ...styles.statusClosed };
      default:
        return styles.statusBadge;
    }
  };

  if (loading) {
    return <div style={styles.container}>Loading ticket details...</div>;
  }

  if (!ticket) {
    return <div style={styles.container}>Ticket not found.</div>;
  }

  // decode token to compare userId
  const currentUserId = token
    ? JSON.parse(atob(token.split('.')[1])).userId
    : null;

    // console.log("current user id", currentUserId)

  return (
    <div style={styles.container}>
      <button
        onClick={() => navigate('/tickets')}
        style={styles.backButton}
      >
        &larr; Back to Tickets
      </button>

      <div style={styles.ticketDetails}>
        <h1 style={styles.ticketTitle}>{ticket.title}</h1>
        <p style={styles.ticketDescription}>
          {ticket.description || 'No description provided.'}
        </p>
        <div style={getStatusStyle(ticket.status)}>
          Status: {ticket.status}
        </div>
        <p style={styles.commentMeta}>Created by: {ticket.createdBy}</p>
        <p style={styles.commentMeta}>
          Created at: {new Date(ticket.createdAt).toLocaleString()}
        </p>
      </div>

      <div style={styles.commentsSection}>
        <h2>Comments</h2>
        <form onSubmit={handleAddComment} style={styles.commentForm}>
          <textarea
            style={styles.commentInput}
            placeholder="Add a comment..."
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            required
          />
          <button type="submit" style={styles.commentButton}>
            Add Comment
          </button>
        </form>

        {comments.length === 0 ? (
          <p>No comments yet. Be the first to comment!</p>
        ) : (
          <ul style={styles.commentsList}>
            {comments.map(comment => (
              <li key={comment._id} style={styles.commentItem}>
                <div>
                  <p style={styles.commentText}>{comment.text}</p>
                  <p style={styles.commentMeta}>
                    By:{' '}
                    {comment.createdBy?.username || 'Unknown'} at{' '}
                    {new Date(comment.createdAt).toLocaleString()}
                  </p>
                </div>
                {comment.createdBy?._id === currentUserId && (
                  <button
                    style={styles.deleteButton}
                    onClick={() => handleDeleteComment(comment._id)}
                  >
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

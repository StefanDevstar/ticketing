// frontend/src/api/comments.ts

import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050/api';

// Define types for Comment
export interface Comment {
  _id: string;
  text: string;
  ticket: string;
  createdBy: { _id: string; username: string }; // Populated user info
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentData {
  text: string;
}

// Get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

// Create axios instance with auth header
const createAuthHeaders = () => ({
  Authorization: `Bearer ${getAuthToken()}`,
});

export const getComments = async (ticketId: string): Promise<Comment[]> => {
  const res = await axios.get<Comment[]>(`${BASE_URL}/comments/${ticketId}`, {
    headers: createAuthHeaders(),
  });
  return res.data;
};

export const addComment = async (
  ticketId: string,
  commentData: CreateCommentData
): Promise<Comment> => {
    console.log(ticketId, commentData)
    let HeadersTobesent = createAuthHeaders()
    console.log(HeadersTobesent)
  const res = await axios.post<Comment>(
    `${BASE_URL}/comments/${ticketId}`,
    commentData,
    {
      headers: HeadersTobesent,
    }
  );
  console.log("res", res)
  return res.data;
};

export const deleteComment = async (commentId: string): Promise<void> => {
  await axios.delete<void>(`${BASE_URL}/comments/${commentId}`, {
    headers: createAuthHeaders(),
  });
};

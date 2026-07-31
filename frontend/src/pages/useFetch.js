import { useState, useEffect, useCallback } from 'react';

const API_BASE = 'http://127.0.0.1:8000';

/**
 * Custom hook for fetching data from the API.
 * @param {string} endpoint - The API endpoint to fetch from (e.g., '/developer/tasks').
 * @param {object} options - Optional fetch options (method, headers, body).
 * @returns {{ data: any, loading: boolean, error: string, refetch: function }}
 */
export function useFetch(endpoint, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      };

      const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
      const result = await response.json();

      if (response.ok) {
        setData(result);
      } else {
        setError(result.detail || result.message || `Failed to fetch ${endpoint}`);
      }
    } catch (err) {
      setError('Server connection failed. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [endpoint, JSON.stringify(options)]); // Dependency array to refetch if endpoint or options change

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
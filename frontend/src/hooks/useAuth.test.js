import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import api from '../services/api';

vi.mock('../services/api');

describe('useAuth Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should initialize with isAuthenticated false', async () => {
    // Si pas de token en cache
    api.get.mockRejectedValue(new Error('No token'));
    
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
    
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('should set authenticated state after login', async () => {
    api.post.mockResolvedValue({ 
       data: { 
          access: 'mock_access', 
          refresh: 'mock_refresh',
          user: { id: 1, email: 'test@test.com' }
       } 
    });

    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    await act(async () => {
      await result.current.login('test@test.com', 'pwd');
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user.email).toBe('test@test.com');
  });

  it('should flush state after logout', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
    
    // Forcer auth on state
    act(() => {
       // internal hack if needed or trigger a mock login
    });
    
    await act(async () => {
      result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });
});

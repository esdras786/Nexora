import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Login from './Login';
import { AuthProvider } from '../../context/AuthContext';
import * as toastify from 'react-toastify';

// Mock du context Auth
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    login: vi.fn().mockResolvedValue(),
  }),
  AuthProvider: ({children}) => <div>{children}</div>
}));

vi.mock('react-toastify', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn()
  }
}));

describe('Login Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login form correctly', () => {
    render(<BrowserRouter><Login /></BrowserRouter>);
    expect(screen.getByPlaceholderText(/votre@email.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/votre mot de passe/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Se connecter/i })).toBeInTheDocument();
  });

  it('shows validation errors if fields are empty', async () => {
    render(<BrowserRouter><Login /></BrowserRouter>);
    fireEvent.submit(screen.getByRole('button', { name: /Se connecter/i }));
    
    await waitFor(() => {
      expect(screen.getByText(/email invalide/i)).toBeInTheDocument();
      expect(screen.getByText(/minimum 8 caractères/i)).toBeInTheDocument();
    });
  });

  it('calls login API on valid submit', async () => {
    const mockLogin = vi.fn().mockResolvedValue();
    vi.spyOn(require('../../context/AuthContext'), 'useAuth').mockReturnValue({ login: mockLogin });

    render(<BrowserRouter><Login /></BrowserRouter>);
    
    fireEvent.change(screen.getByPlaceholderText(/votre@email.com/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/votre mot de passe/i), { target: { value: 'StrongPassword123!' } });
    
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'StrongPassword123!', false);
    });
  });

  it('shows toast error if login fails', async () => {
    const mockLogin = vi.fn().mockRejectedValue(new Error('Erreur API'));
    vi.spyOn(require('../../context/AuthContext'), 'useAuth').mockReturnValue({ login: mockLogin });

    render(<BrowserRouter><Login /></BrowserRouter>);
    
    fireEvent.change(screen.getByPlaceholderText(/votre@email.com/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/votre mot de passe/i), { target: { value: 'StrongPassword123!' } });
    
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    await waitFor(() => {
      expect(toastify.toast.error).toHaveBeenCalledWith('Identifiants incorrects ou serveur indisponible.');
    });
  });
});

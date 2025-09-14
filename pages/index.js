import { useState, useEffect } from 'react';

export default function Home() {
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showAccounts, setShowAccounts] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const userData = JSON.parse(localStorage.getItem('user'));
      setUser(userData);
      fetchNotes(token);
    }
  }, []);

  const login = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        fetchNotes(data.token);
        setNewNote({ title: '', content: '' });
        setError('');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Login failed');
    }
  };

  const fetchNotes = async (token) => {
    try {
      const res = await fetch('/api/notes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setNotes(data);
    } catch (err) {
      console.error('Failed to fetch notes');
    }
  };

  const createNote = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newNote)
      });
      const data = await res.json();
      if (res.ok) {
        setNotes([data, ...notes]);
        setNewNote({ title: '', content: '' });
        setError('');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to create note');
    }
  };

  const deleteNote = async (id) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotes(notes.filter(note => note.id !== id));
        fetchNotes(token);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to delete note');
      }
    } catch (err) {
      setError('Failed to delete note');
    }
  };

  const updateNote = async (id, title, content) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, content })
      });
      if (res.ok) {
        setEditingNote(null);
        fetchNotes(token);
        setError('');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to update note');
      }
    } catch (err) {
      setError('Failed to update note');
    }
  };

  const upgrade = async () => {
    const token = localStorage.getItem('token');
    const tenantSlug = user.email.includes('acme') ? 'acme' : 'globex';
    try {
      const res = await fetch(`/api/tenants/${tenantSlug}/upgrade`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Upgraded to Pro plan!');
        setError('');
      } else {
        const data = await res.json();
        setError(data.error);
      }
    } catch (err) {
      setError('Upgrade failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setNotes([]);
  };

  const getStyles = () => {
    const lightTheme = {
      background: 'linear-gradient(135deg, #e8dcc6 0%, #d4c4a8 100%)',
      glass: 'rgba(245, 241, 235, 0.25)',
      border: 'rgba(139, 125, 107, 0.2)',
      inputBg: 'rgba(255, 255, 255, 0.5)',
      text: '#5d4e37',
      textSecondary: '#8b7d6b',
      cardBg: 'rgba(255, 255, 255, 0.3)'
    };
    
    const darkTheme = {
      background: 'linear-gradient(135deg, #2c2416 0%, #1a1611 100%)',
      glass: 'rgba(40, 35, 25, 0.4)',
      border: 'rgba(139, 125, 107, 0.3)',
      inputBg: 'rgba(60, 50, 35, 0.6)',
      text: '#e8dcc6',
      textSecondary: '#d4c4a8',
      cardBg: 'rgba(60, 50, 35, 0.3)'
    };
    
    const theme = darkMode ? darkTheme : lightTheme;
    
    return {
      body: {
        margin: 0,
        minHeight: '100vh',
        background: theme.background,
        fontFamily: 'system-ui, -apple-system, sans-serif'
      },
      container: {
        minHeight: '100vh',
        padding: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      },
      glass: {
        background: theme.glass,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${theme.border}`,
        borderRadius: '20px',
        padding: '30px',
        boxShadow: '0 20px 60px rgba(139, 125, 107, 0.3), 0 8px 32px rgba(139, 125, 107, 0.2)'
      },
      input: {
        width: '100%',
        padding: '12px 16px',
        border: `1px solid ${theme.border}`,
        borderRadius: '12px',
        background: theme.inputBg,
        backdropFilter: 'blur(5px)',
        fontSize: '14px',
        color: theme.text,
        outline: 'none',
        transition: 'all 0.3s ease',
        marginBottom: '15px'
      },
      button: {
        padding: '12px 24px',
        border: 'none',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #d4c4a8 0%, #b8a082 100%)',
        color: '#5d4e37',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        fontSize: '14px',
        transform: 'translateY(0)',
        boxShadow: '0 4px 15px rgba(139, 125, 107, 0.2)'
      },
      buttonSecondary: {
        background: theme.border,
        color: theme.textSecondary,
        border: `1px solid ${theme.border}`
      },
      noteCard: {
        background: theme.cardBg,
        backdropFilter: 'blur(5px)',
        border: `1px solid ${theme.border}`,
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '15px',
        transition: 'all 0.3s ease',
        cursor: 'pointer'
      },
      title: {
        color: theme.text,
        fontSize: '28px',
        fontWeight: '700',
        marginBottom: '30px',
        textAlign: 'center'
      },
      error: {
        color: '#d4756b',
        background: 'rgba(212, 117, 107, 0.1)',
        padding: '10px',
        borderRadius: '8px',
        marginBottom: '15px',
        fontSize: '14px'
      },
      text: {
        color: theme.text
      },
      textSecondary: {
        color: theme.textSecondary
      }
    };
  };
  
  const styles = getStyles();

  if (!user) {
    return (
      <div style={styles.body}>
        <div style={styles.container}>
          <div style={{...styles.glass, maxWidth: '400px', width: '100%'}}>
            <h1 style={styles.title}>SaaS Notes</h1>
            <form onSubmit={login}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                required
              />
              <button 
                type="submit" 
                style={{...styles.button, width: '100%'}}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(139, 125, 107, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(139, 125, 107, 0.2)';
                }}
              >
                Login
              </button>
            </form>
            {error && <div style={styles.error}>{error}</div>}
            <div style={{marginTop: '25px', textAlign: 'center'}}>
              <div style={{display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '15px'}}>
                <button 
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  style={{...styles.button, ...styles.buttonSecondary, fontSize: '12px', padding: '8px 16px'}}
                >
                  {darkMode ? '☀️' : '🌙'}
                </button>
                <button 
                  type="button"
                  onClick={() => setShowAccounts(!showAccounts)}
                  style={{...styles.button, ...styles.buttonSecondary, fontSize: '12px', padding: '8px 16px'}}
                >
                  {showAccounts ? '▲ Hide' : '▼ Show'} Test Accounts
                </button>
              </div>
              <div style={{
                maxHeight: showAccounts ? '200px' : '0',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                opacity: showAccounts ? 1 : 0
              }}>
                <div style={{marginTop: '15px', fontSize: '12px', ...styles.textSecondary}}>
                  <p style={{margin: '4px 0'}}>admin@acme.test / password</p>
                  <p style={{margin: '4px 0'}}>user@acme.test / password</p>
                  <p style={{margin: '4px 0'}}>admin@globex.test / password</p>
                  <p style={{margin: '4px 0'}}>user@globex.test / password</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.body}>
      <div style={{padding: '20px', maxWidth: '900px', margin: '0 auto'}}>
        <div style={styles.glass}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px'}}>
            <div>
              <h1 style={{...styles.title, margin: 0, textAlign: 'left', fontSize: '24px'}}>My Notes</h1>
              <p style={{...styles.textSecondary, margin: '5px 0 0 0', fontSize: '14px'}}>{user.email} • {user.role}</p>
            </div>
            <div style={{display: 'flex', gap: '10px'}}>
              <button 
                onClick={() => setDarkMode(!darkMode)}
                style={{...styles.button, ...styles.buttonSecondary, padding: '8px 12px'}}
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
              <button 
                onClick={logout} 
                style={styles.button}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 25px rgba(139, 125, 107, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(139, 125, 107, 0.2)';
              }}
              >
                Logout
              </button>
            </div>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={createNote} style={{marginBottom: '30px'}}>
            <input
              type="text"
              placeholder="Note title"
              value={newNote.title}
              onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
              style={styles.input}
              required
            />
            <textarea
              placeholder="Write your note..."
              value={newNote.content}
              onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
              style={{...styles.input, height: '100px', resize: 'vertical'}}
            />
            <div style={{display: 'flex', gap: '10px'}}>
              <button 
                type="submit" 
                style={styles.button}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(139, 125, 107, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(139, 125, 107, 0.2)';
                }}
              >
                Create Note
              </button>
              {user.role === 'admin' && (
                <button 
                  type="button" 
                  onClick={upgrade} 
                  style={styles.button}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(139, 125, 107, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(139, 125, 107, 0.2)';
                  }}
                >
                  Upgrade to Pro
                </button>
              )}
            </div>
          </form>

          <div>
            <h2 style={{...styles.text, fontSize: '18px', marginBottom: '20px'}}>Your Notes ({notes.length})</h2>
            {notes.length === 0 ? (
              <div style={{...styles.noteCard, textAlign: 'center', ...styles.textSecondary}}>
                No notes yet. Create your first note above!
              </div>
            ) : (
              notes.map(note => (
                <div 
                  key={note.id} 
                  style={styles.noteCard}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(139, 125, 107, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {editingNote === note.id ? (
                    <div>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={{...styles.input, marginBottom: '10px'}}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            updateNote(note.id, editTitle, editContent);
                          }
                        }}
                      />
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        style={{...styles.input, height: '80px', marginBottom: '10px'}}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && e.ctrlKey) {
                            updateNote(note.id, editTitle, editContent);
                          }
                        }}
                      />
                      <div style={{display: 'flex', gap: '8px'}}>
                        <button 
                          onClick={() => updateNote(note.id, editTitle, editContent)}
                          style={{...styles.button, padding: '6px 12px', fontSize: '12px'}}
                        >
                          Save
                        </button>
                        <button 
                          onClick={() => setEditingNote(null)}
                          style={{...styles.button, ...styles.buttonSecondary, padding: '6px 12px', fontSize: '12px'}}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                      <div style={{flex: 1}}>
                        <h3 style={{...styles.text, margin: '0 0 10px 0', fontSize: '16px', fontWeight: '600'}}>{note.title}</h3>
                        <p style={{...styles.textSecondary, margin: 0, lineHeight: '1.5'}}>{note.content}</p>
                      </div>
                      <div style={{display: 'flex', gap: '8px', marginLeft: '15px'}}>
                        <button 
                          onClick={() => {
                            setEditingNote(note.id);
                            setEditTitle(note.title);
                            setEditContent(note.content);
                          }}
                          style={{...styles.button, ...styles.buttonSecondary, padding: '8px 12px', fontSize: '12px'}}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-1px)';
                            e.target.style.boxShadow = '0 4px 15px rgba(139, 125, 107, 0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => deleteNote(note.id)} 
                          style={{...styles.button, ...styles.buttonSecondary, padding: '8px 12px', fontSize: '12px'}}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-1px)';
                            e.target.style.boxShadow = '0 4px 15px rgba(139, 125, 107, 0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0)';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
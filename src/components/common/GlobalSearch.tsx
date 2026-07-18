import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  InputAdornment,
  Box,
  Divider,
  Chip,
} from '../plain-ui';
import { Search, User, BookOpen, Clock } from 'lucide-react';
import type { Student } from '../../../electron/preload';

type GlobalSearchProps = {
  onNavigateToStudent: (id: number) => void;
  open: boolean;
  onClose: () => void;
};

const DEBOUNCE_MS = 220;

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ onNavigateToStudent, open, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Student[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem('vjb_recent_searches');
      if (raw) setRecentSearches(JSON.parse(raw));
    } catch (e) {
      console.error(e);
    }
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setResults([]);
      setSelectedIndex(0);
      return;
    }

    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(async () => {
      try {
        const resp = await window.electronAPI.queryStudents({ search: searchTerm, limit: 8 });
        setResults(resp.students || []);
        setSelectedIndex(0);
      } catch (err) {
        console.error('GlobalSearch query error', err);
        setResults([]);
      }
    }, DEBOUNCE_MS) as unknown as number;

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [searchTerm]);

  const saveRecent = useCallback((term: string) => {
    const updated = [term, ...recentSearches.filter((t) => t !== term)].slice(0, 6);
    setRecentSearches(updated);
    try {
      localStorage.setItem('vjb_recent_searches', JSON.stringify(updated));
    } catch {}
  }, [recentSearches]);

  const handleSelectStudent = useCallback((student: Student) => {
    if (!student || typeof student.id !== 'number') return;
    saveRecent(student.name);
    onNavigateToStudent(student.id);
    setSearchTerm('');
    onClose();
  }, [onNavigateToStudent, onClose, saveRecent]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((s) => (results.length ? Math.min(s + 1, results.length - 1) : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((s) => (results.length ? Math.max(s - 1, 0) : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) handleSelectStudent(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: { sx: { borderRadius: 8, overflow: 'hidden', backgroundImage: 'none' } },
      }}
    >
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center' }}>
          <TextField
            fullWidth
            autoFocus
            inputRef={inputRef}
            placeholder="Search students, mobile, village, ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(String((e.target as HTMLInputElement).value))}
            onKeyDown={handleKeyDown}
            variant="standard"
            slotProps={{
              input: {
                disableUnderline: true,
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 1 }}>
                    <Search size={18} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <Chip label="ESC" sx={{ fontSize: 11, height: 20 }} />
                ),
                sx: { fontSize: '1rem', py: 0.4 },
              },
            }}
          />
        </Box>

        <Divider />

        {!searchTerm && recentSearches.length > 0 && (
          <Box sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1, fontWeight: 600 }}>
              <Clock size={12} style={{ marginRight: 8 }} /> RECENT SEARCHES
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {recentSearches.map((term, i) => (
                <Chip key={i} label={term} size="small" onClick={() => setSearchTerm(term)} sx={{ cursor: 'pointer' }} />
              ))}
            </Box>
          </Box>
        )}

        {searchTerm && results.length > 0 && (
          <List sx={{ p: 0, maxHeight: 360, overflowY: 'auto' }}>
            {results.map((student, idx) => (
              <ListItem
                key={student.id}
                onClick={() => handleSelectStudent(student)}
                sx={{
                  py: 1.25,
                  px: 2.5,
                  cursor: 'pointer',
                  backgroundColor: idx === selectedIndex ? 'action.selected' : 'transparent',
                }}
              >
                <ListItemAvatar>
                  <Avatar src={student.profile_photo_path || undefined} sx={{ width: 40, height: 40 }}>
                    <User size={18} />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>{student.name}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <BookOpen size={12} /> {student.class} - {student.section}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                      <Typography variant="caption" color="text.secondary">ID: {student.student_id} | Mobile: {student.mobile || 'N/A'}</Typography>
                      <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>{student.school}</Typography>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}

        {searchTerm && results.length === 0 && (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">No students found matching "{searchTerm}"</Typography>
          </Box>
        )}

        {!searchTerm && recentSearches.length === 0 && (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">Type to search by name, school, district, mobile...</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>Use ↑ ↓ to navigate, Enter to select</Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

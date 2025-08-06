import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Button,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/api';
import { useNavigate } from 'react-router-dom';

const FriendsPage = () => {
  const { user } = useAuth();
  const [friends, setFriends] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    try {
      const response = await userService.getFriends();
      setFriends(response.data);
    } catch (error) {
      setError('Failed to load friends');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const response = await userService.searchUsers(query);
        setSearchResults(response.data);
      } catch (error) {
        setSearchResults([]);
      }
    } else {
      setSearchResults([]);
    }
  };

  const handleViewProfile = (username) => {
    navigate(`/profile/${username}`);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md">
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Typography variant="h4" gutterBottom>
        Friends
      </Typography>
      
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Search Users
        </Typography>
        <TextField
          fullWidth
          placeholder="Search by username, first name, or last name"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          variant="outlined"
        />
        
        {searchResults.length > 0 && (
          <Box mt={2}>
            <Typography variant="h6" gutterBottom>
              Search Results
            </Typography>
            <List>
              {searchResults.map((result) => (
                <ListItem key={result.id}>
                  <ListItemAvatar>
                    <Avatar
                      src={`https://ui-avatars.com/api/?name=${result.firstName}+${result.lastName}&background=random`}
                    />
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${result.firstName} ${result.lastName}`}
                    secondary={`@${result.username}`}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => handleViewProfile(result.username)}
                  >
                    View Profile
                  </Button>
                </ListItem>
              ))}
            </List>
          </Box>
        )}
      </Paper>

      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Your Friends ({friends.length})
        </Typography>
        {friends.length === 0 ? (
          <Typography color="textSecondary">
            You don't have any friends yet. Start by searching for users above!
          </Typography>
        ) : (
          <List>
            {friends.map((friend) => (
              <ListItem key={friend.id}>
                <ListItemAvatar>
                  <Avatar
                    src={`https://ui-avatars.com/api/?name=${friend.firstName}+${friend.lastName}&background=random`}
                  />
                </ListItemAvatar>
                <ListItemText
                  primary={`${friend.firstName} ${friend.lastName}`}
                  secondary={`@${friend.username}`}
                />
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => handleViewProfile(friend.username)}
                >
                  View Profile
                </Button>
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </Container>
  );
};

export default FriendsPage;

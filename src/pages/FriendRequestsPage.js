import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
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
import { friendRequestService } from '../services/api';

const FriendRequestsPage = () => {
  const { user } = useAuth();
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFriendRequests();
  }, []);

  const fetchFriendRequests = async () => {
    try {
      const response = await friendRequestService.getPendingRequests();
      const received = response.data.filter(req => req.receiver.id === user.id);
      const sent = response.data.filter(req => req.sender.id === user.id);
      
      setReceivedRequests(received);
      setSentRequests(sent);
    } catch (error) {
      setError('Failed to load friend requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      await friendRequestService.acceptFriendRequest(requestId);
      fetchFriendRequests();
    } catch (error) {
      setError('Failed to accept friend request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await friendRequestService.rejectFriendRequest(requestId);
      fetchFriendRequests();
    } catch (error) {
      setError('Failed to reject friend request');
    }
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
        Friend Requests
      </Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Received Requests ({receivedRequests.length})
        </Typography>
        {receivedRequests.length === 0 ? (
          <Typography color="textSecondary">
            No pending friend requests
          </Typography>
        ) : (
          <List>
            {receivedRequests.map((request) => (
              <ListItem key={request.id}>
                <ListItemAvatar>
                  <Avatar
                    src={`https://ui-avatars.com/api/?name=${request.sender.firstName}+${request.sender.lastName}&background=random`}
                  />
                </ListItemAvatar>
                <ListItemText
                  primary={`${request.sender.firstName} ${request.sender.lastName}`}
                  secondary={`@${request.sender.username}`}
                />
                <Box>
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    onClick={() => handleAcceptRequest(request.id)}
                    sx={{ mr: 1 }}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="small"
                    onClick={() => handleRejectRequest(request.id)}
                  >
                    Reject
                  </Button>
                </Box>
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Sent Requests ({sentRequests.length})
        </Typography>
        {sentRequests.length === 0 ? (
          <Typography color="textSecondary">
            No sent friend requests
          </Typography>
        ) : (
          <List>
            {sentRequests.map((request) => (
              <ListItem key={request.id}>
                <ListItemAvatar>
                  <Avatar
                    src={`https://ui-avatars.com/api/?name=${request.receiver.firstName}+${request.receiver.lastName}&background=random`}
                  />
                </ListItemAvatar>
                <ListItemText
                  primary={`${request.receiver.firstName} ${request.receiver.lastName}`}
                  secondary={`@${request.receiver.username}`}
                />
                <Chip label="Pending" color="default" />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>
    </Container>
  );
};

export default FriendRequestsPage;

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Avatar,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { userService, friendRequestService } from '../services/api';

const ProfilePage = () => {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFriend, setIsFriend] = useState(false);
  const [friendRequestSent, setFriendRequestSent] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const [profileResponse, friendsResponse] = await Promise.all([
        userService.getUserByUsername(username),
        userService.getFriends(),
      ]);
      
      setProfileUser(profileResponse.data);
      setFriends(friendsResponse.data);
      
      // Check if already friends
      const isAlreadyFriend = friendsResponse.data.some(
        friend => friend.username === username
      );
      setIsFriend(isAlreadyFriend);
    } catch (error) {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSendFriendRequest = async () => {
    try {
      await friendRequestService.sendFriendRequest(profileUser.id);
      setFriendRequestSent(true);
    } catch (error) {
      setError('Failed to send friend request');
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

  const isOwnProfile = currentUser?.username === username;

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Box display="flex" alignItems="center" mb={3}>
          <Avatar
            sx={{ width: 80, height: 80, mr: 3 }}
            src={`https://ui-avatars.com/api/?name=${profileUser?.firstName}+${profileUser?.lastName}&background=random`}
          />
          <Box>
            <Typography variant="h4" gutterBottom>
              {profileUser?.firstName} {profileUser?.lastName}
            </Typography>
            <Typography variant="h6" color="textSecondary">
              @{profileUser?.username}
            </Typography>
            <Typography variant="body1" color="textSecondary">
              {profileUser?.email}
            </Typography>
          </Box>
        </Box>

        {!isOwnProfile && (
          <Box mb={3}>
            {!isFriend && !friendRequestSent && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleSendFriendRequest}
              >
                Send Friend Request
              </Button>
            )}
            {friendRequestSent && (
              <Typography variant="body2" color="textSecondary">
                Friend request sent
              </Typography>
            )}
            {isFriend && (
              <Typography variant="body2" color="primary">
                You are friends
              </Typography>
            )}
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        <Typography variant="h5" gutterBottom>
          Friends ({friends.length})
        </Typography>
        <List>
          {friends.map((friend) => (
            <ListItem key={friend.id}>
              <Avatar
                sx={{ width: 40, height: 40, mr: 2 }}
                src={`https://ui-avatars.com/api/?name=${friend.firstName}+${friend.lastName}&background=random`}
              />
              <ListItemText
                primary={`${friend.firstName} ${friend.lastName}`}
                secondary={`@${friend.username}`}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Container>
  );
};

export default ProfilePage;

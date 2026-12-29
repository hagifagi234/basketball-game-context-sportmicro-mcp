import axios from 'axios';

export const getPlayerProjections = async (matchId: string) => {
  try {
    const response = await axios.get(
      `https://basketball.sportmicro.com/player-projections?match_id=eq.${matchId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching player projections:', error instanceof Error ? error.message : 'Unknown error');
    throw error;
  }
};
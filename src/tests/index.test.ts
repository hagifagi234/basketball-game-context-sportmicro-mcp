import axios from 'axios';
import { getPlayerProjections } from '../index';

jest.mock('axios');

const mockedGet = axios.get as jest.MockedFunction<typeof axios.get>;

describe('getPlayerProjections', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns projection rows from the documented match filter', async () => {
    const rows = [{ id: 1, projected_statistics: { points: 20 } }];
    mockedGet.mockResolvedValueOnce({ data: rows } as Awaited<ReturnType<typeof axios.get>>);

    await expect(getPlayerProjections('123456')).resolves.toEqual(rows);
    expect(mockedGet).toHaveBeenCalledWith(
      'https://basketball.sportmicro.com/player-projections?match_id=eq.123456'
    );
  });

  it('returns an empty array when the source has no matching projections', async () => {
    mockedGet.mockResolvedValueOnce({ data: [] } as Awaited<ReturnType<typeof axios.get>>);

    await expect(getPlayerProjections('no-projections')).resolves.toEqual([]);
  });

  it('logs and rethrows request failures', async () => {
    const requestError = new Error('Request failed');
    const logError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mockedGet.mockRejectedValueOnce(requestError);

    await expect(getPlayerProjections('123456')).rejects.toBe(requestError);
    expect(logError).toHaveBeenCalledWith('Error fetching player projections:', 'Request failed');

    logError.mockRestore();
  });
});

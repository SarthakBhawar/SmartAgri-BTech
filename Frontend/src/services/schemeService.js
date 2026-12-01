import api from './api';

export const getSchemes = async () => {
  const response = await api.get('/schemes', { params: { limit: 100 } });
  return response.data.schemes;
};

export const getScheme = async (schemeId) => {
  const response = await api.get(`/schemes/${encodeURIComponent(schemeId)}`);
  return response.data.scheme;
};

export const getSchemeVideos = async ({ query, schemeId }) => {
  const response = await api.get('/youtube/scheme-videos', { params: { query, schemeId } });
  return response.data.videos || [];
};

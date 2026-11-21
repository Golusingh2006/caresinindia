import { useEffect, useState } from 'react';
import api from './api';

// In-memory cache to prevent unnecessary network re-fetches
const cache = {
  hospitals: null,
  hospitalMetadata: null,
  reviews: null,
  specialities: null,
  specialityColumns: null,
  specialityCategories: null,
  doctors: null,
};

// -------------------------------------------------------------
// HOSPITALS API SERVICES
// -------------------------------------------------------------
export const getHospitals = async (params = {}) => {
  try {
    const hasParams = Object.keys(params).length > 0;
    if (!hasParams && cache.hospitals) {
      return { hospitals: cache.hospitals, metadata: cache.hospitalMetadata };
    }

    const res = await api.get('/hospitals', { params });
    const hospitals = res.data?.data || [];
    const metadata = res.data?.metadata || {};

    if (!hasParams) {
      cache.hospitals = hospitals;
      cache.hospitalMetadata = metadata;
    }

    return { hospitals, metadata };
  } catch (err) {
    console.error('Error fetching hospitals from API:', err);
    return { hospitals: cache.hospitals || [], metadata: cache.hospitalMetadata || {} };
  }
};

export const getHospitalById = async (id) => {
  try {
    if (cache.hospitals) {
      const targetId = String(id).toLowerCase().trim();
      const cached = cache.hospitals.find(
        (h) =>
          h.id.toLowerCase() === targetId ||
          (h.name && h.name.toLowerCase().includes(targetId)) ||
          (h.shortName && h.shortName.toLowerCase().includes(targetId))
      );
      if (cached) return cached;
    }

    const res = await api.get(`/hospitals/${id}`);
    return res.data?.data || null;
  } catch (err) {
    console.error(`Error fetching hospital ${id} from API:`, err);
    return null;
  }
};

export const useHospitals = (params = {}) => {
  const [hospitals, setHospitals] = useState(cache.hospitals || []);
  const [metadata, setMetadata] = useState(cache.hospitalMetadata || {});
  const [loading, setLoading] = useState(!cache.hospitals);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    getHospitals(params)
      .then((res) => {
        if (isMounted) {
          setHospitals(res.hospitals);
          setMetadata(res.metadata);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [JSON.stringify(params)]);

  return { hospitals, metadata, loading, error };
};

// -------------------------------------------------------------
// PATIENT REVIEWS / BLOGS API SERVICES
// -------------------------------------------------------------
export const getPatientReviews = async (params = {}) => {
  try {
    const hasParams = Object.keys(params).length > 0;
    if (!hasParams && cache.reviews) {
      return cache.reviews;
    }

    const res = await api.get('/patient-reviews', { params });
    const reviews = res.data?.data || [];

    if (!hasParams) {
      cache.reviews = reviews;
    }

    return reviews;
  } catch (err) {
    console.error('Error fetching patient reviews from API:', err);
    return cache.reviews || [];
  }
};

export const getPatientReviewById = async (id) => {
  try {
    if (cache.reviews) {
      const cached = cache.reviews.find((r) => String(r.id) === String(id));
      if (cached) return cached;
    }

    const res = await api.get(`/patient-reviews/${id}`);
    return res.data?.data || null;
  } catch (err) {
    console.error(`Error fetching patient review ${id} from API:`, err);
    return null;
  }
};

export const usePatientReviews = (params = {}) => {
  const [reviews, setReviews] = useState(cache.reviews || []);
  const [loading, setLoading] = useState(!cache.reviews);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    getPatientReviews(params)
      .then((data) => {
        if (isMounted) {
          setReviews(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [JSON.stringify(params)]);

  return { reviews, loading, error };
};

// -------------------------------------------------------------
// SPECIALITIES API SERVICES
// -------------------------------------------------------------
export const getSpecialities = async (params = {}) => {
  try {
    const hasParams = Object.keys(params).length > 0;
    if (!hasParams && cache.specialities) {
      return {
        specialities: cache.specialities,
        columns: cache.specialityColumns || { 1: [], 2: [], 3: [], 4: [] },
        categories: cache.specialityCategories || [],
      };
    }

    const res = await api.get('/specialities', { params });
    const specialities = res.data?.data || [];
    const columns = res.data?.columns || { 1: [], 2: [], 3: [], 4: [] };
    const categories = res.data?.categories || [];

    if (!hasParams) {
      cache.specialities = specialities;
      cache.specialityColumns = columns;
      cache.specialityCategories = categories;
    }

    return { specialities, columns, categories };
  } catch (err) {
    console.error('Error fetching specialities from API:', err);
    return {
      specialities: cache.specialities || [],
      columns: cache.specialityColumns || { 1: [], 2: [], 3: [], 4: [] },
      categories: cache.specialityCategories || [],
    };
  }
};

export const getSpecialityById = async (id) => {
  try {
    if (cache.specialities) {
      const targetId = String(id).toLowerCase().trim();
      const cached = cache.specialities.find((s) => s.id.toLowerCase() === targetId);
      if (cached) return cached;
    }

    const res = await api.get(`/specialities/${id}`);
    return res.data?.data || null;
  } catch (err) {
    console.error(`Error fetching speciality ${id} from API:`, err);
    return null;
  }
};

export const useSpecialities = (params = {}) => {
  const [specialities, setSpecialities] = useState(cache.specialities || []);
  const [columns, setColumns] = useState(
    cache.specialityColumns || { 1: [], 2: [], 3: [], 4: [] }
  );
  const [categories, setCategories] = useState(cache.specialityCategories || []);
  const [loading, setLoading] = useState(!cache.specialities);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    getSpecialities(params)
      .then((res) => {
        if (isMounted) {
          setSpecialities(res.specialities);
          setColumns(res.columns);
          setCategories(res.categories);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [JSON.stringify(params)]);

  return { specialities, columns, categories, loading, error };
};

// -------------------------------------------------------------
// DOCTORS API SERVICES
// -------------------------------------------------------------
export const getDoctors = async (params = {}) => {
  try {
    const hasParams = Object.keys(params).length > 0;
    if (!hasParams && cache.doctors) {
      return cache.doctors;
    }

    const res = await api.get('/doctors', { params });
    const doctors = res.data?.doctors || res.data?.data || [];

    if (!hasParams) {
      cache.doctors = doctors;
    }

    return doctors;
  } catch (err) {
    console.error('Error fetching doctors from API:', err);
    return cache.doctors || [];
  }
};

export const useDoctors = (params = {}) => {
  const [doctors, setDoctors] = useState(cache.doctors || []);
  const [loading, setLoading] = useState(!cache.doctors);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    getDoctors(params)
      .then((data) => {
        if (isMounted) {
          setDoctors(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [JSON.stringify(params)]);

  return { doctors, loading, error };
};

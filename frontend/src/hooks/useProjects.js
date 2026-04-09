import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import projectsService from '../services/projects.service';

// initialFilters est passé en dehors du composant pour éviter les re-renders infinis
const DEFAULT_FILTERS = {};

export const useProjects = (initialFilters = DEFAULT_FILTERS) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ results: [], count: 0, next: null, previous: null });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // On stabilise initialFilters avec une ref pour éviter les boucles infinies
  const initialFiltersRef = useRef(initialFilters);

  const filters = useMemo(() => {
    const parsedFilters = { ...initialFiltersRef.current };

    const search = searchParams.get('search');
    if (search) parsedFilters.search = search;

    const sector = searchParams.get('sector');
    if (sector) parsedFilters.sector = sector.split(',');

    const ordering = searchParams.get('ordering');
    if (ordering) parsedFilters.ordering = ordering;

    const status = searchParams.get('status');
    if (status) parsedFilters.status = status;

    const days = searchParams.get('days_remaining');
    if (days) parsedFilters.days_remaining = days;

    return parsedFilters;
  }, [searchParams]);

  const page = Number(searchParams.get('page')) || 1;

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await projectsService.getProjects(filters, page);
      if (Array.isArray(result)) {
        setData({ results: result, count: result.length, next: null, previous: null });
      } else {
        setData(result);
      }
    } catch (err) {
      console.error('Erreur API projects:', err);
      setData({ results: [], count: 0, next: null, previous: null });
      setError('Impossible de charger les projets.');
    } finally {
      setIsLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const updateFilters = (newFilters) => {
    const currentParams = Object.fromEntries([...searchParams]);
    const updatedParams = { ...currentParams, ...newFilters, page: '1' };

    Object.keys(updatedParams).forEach(key => {
      if (!updatedParams[key]) delete updatedParams[key];
    });

    if (newFilters.sector && Array.isArray(newFilters.sector)) {
      if (newFilters.sector.length > 0) {
        updatedParams.sector = newFilters.sector.join(',');
      } else {
        delete updatedParams.sector;
      }
    }

    setSearchParams(updatedParams);
  };

  const setPage = (newPage) => {
    const currentParams = Object.fromEntries([...searchParams]);
    setSearchParams({ ...currentParams, page: newPage.toString() });
  };

  return {
    data,
    isLoading,
    error,
    filters,
    page,
    updateFilters,
    setPage,
    refetch: fetchProjects
  };
};
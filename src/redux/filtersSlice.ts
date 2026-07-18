import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { QueryParams } from '../../electron/preload';

interface FiltersState {
  activeFilters: QueryParams;
  presets: { id: number; preset_name: string; filter_json: string }[];
  sidebarOpen: boolean;
  selectedPresetId: number | null;
}

const defaultFilters: QueryParams = {
  search: '',
  school: '',
  class: '',
  section: '',
  gender: '',
  blood_group: '',
  payment_status: '',
  district: '',
  taluk: '',
  village: '',
  admission_year: undefined,
  ageMin: undefined,
  ageMax: undefined,
  has_aadhaar: undefined,
  has_birth_certificate: undefined,
  has_fee_receipt: undefined,
  has_profile_photo: undefined,
  is_favorite: undefined,
  sortBy: 'name',
  sortOrder: 'ASC',
  limit: 25,
  offset: 0,
};

const initialState: FiltersState = {
  activeFilters: defaultFilters,
  presets: [],
  sidebarOpen: true,
  selectedPresetId: null,
};

export const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setFilterValue: (state, action: PayloadAction<{ key: keyof QueryParams; value: any }>) => {
      const { key, value } = action.payload;
      state.activeFilters = {
        ...state.activeFilters,
        [key]: value,
        offset: key !== 'limit' && key !== 'offset' ? 0 : state.activeFilters.offset, // Reset offset when other filters change
      };
      state.selectedPresetId = null;
    },
    setAllFilters: (state, action: PayloadAction<QueryParams>) => {
      state.activeFilters = { ...defaultFilters, ...action.payload };
    },
    clearFilters: (state) => {
      state.activeFilters = {
        ...defaultFilters,
        // Preserve sorting and pagination limit
        sortBy: state.activeFilters.sortBy,
        sortOrder: state.activeFilters.sortOrder,
        limit: state.activeFilters.limit,
      };
      state.selectedPresetId = null;
    },
    setPresets: (state, action: PayloadAction<{ id: number; preset_name: string; filter_json: string }[]>) => {
      state.presets = action.payload;
    },
    setSelectedPresetId: (state, action: PayloadAction<number | null>) => {
      state.selectedPresetId = action.payload;
    },
    toggleFiltersSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
  },
});

export const {
  setFilterValue,
  setAllFilters,
  clearFilters,
  setPresets,
  setSelectedPresetId,
  toggleFiltersSidebar,
} = filtersSlice.actions;

export default filtersSlice.reducer;
export { defaultFilters };

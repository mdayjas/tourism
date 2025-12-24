import { Fragment, useState } from 'react';
import { Dialog, Disclosure, Transition } from '@headlessui/react';
import { 
  XMarkIcon, 
  FunnelIcon,
  ChevronDownIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import Button from '../common/Button';

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'cultural', label: 'Cultural' },
  { value: 'food', label: 'Food & Wine' },
  { value: 'nature', label: 'Nature' },
  { value: 'city', label: 'City Tours' },
  { value: 'beach', label: 'Beach' },
  { value: 'historical', label: 'Historical' },
  { value: 'wellness', label: 'Wellness' },
];

const priceRanges = [
  { value: '', label: 'Any Price' },
  { value: '0-1000', label: 'Under ₹1,000' },
  { value: '1000-2500', label: '₹1,000 - ₹2,500' },
  { value: '2500-5000', label: '₹2,500 - ₹5,000' },
  { value: '5000-10000', label: '₹5,000 - ₹10,000' },
  { value: '10000-', label: '₹10,000+' },
];

const durations = [
  { value: '', label: 'Any Duration' },
  { value: '1-3', label: '1-3 hours' },
  { value: '4-6', label: '4-6 hours' },
  { value: '7-12', label: 'Half day (7-12 hours)' },
  { value: '12-', label: 'Full day (12+ hours)' },
];

const ratings = [
  { value: '', label: 'Any Rating' },
  { value: '4.5', label: '4.5+ Excellent' },
  { value: '4', label: '4+ Very Good' },
  { value: '3.5', label: '3.5+ Good' },
];

const sortOptions = [
  { value: '-createdAt', label: 'Newest' },
  { value: 'price', label: 'Price: Low to High' },
  { value: '-price', label: 'Price: High to Low' },
  { value: '-rating', label: 'Highest Rated' },
  { value: '-numReviews', label: 'Most Reviewed' },
];

const TourFilters = ({ filters, setFilters, onApply }) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      minDuration: '',
      maxDuration: '',
      minRating: '',
      sort: '-createdAt',
      search: '',
    });
  };

  const handlePriceChange = (value) => {
    if (!value) {
      handleFilterChange('minPrice', '');
      handleFilterChange('maxPrice', '');
    } else {
      const [min, max] = value.split('-');
      handleFilterChange('minPrice', min);
      handleFilterChange('maxPrice', max || '');
    }
  };

  const handleDurationChange = (value) => {
    if (!value) {
      handleFilterChange('minDuration', '');
      handleFilterChange('maxDuration', '');
    } else {
      const [min, max] = value.split('-');
      handleFilterChange('minDuration', min);
      handleFilterChange('maxDuration', max || '');
    }
  };

  const FilterSection = ({ title, children }) => (
    <Disclosure as="div" className="border-b border-slate-200 py-4" defaultOpen>
      {({ open }) => (
        <>
          <Disclosure.Button className="flex w-full items-center justify-between text-left">
            <span className="font-medium text-slate-900">{title}</span>
            <ChevronDownIcon
              className={`w-5 h-5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </Disclosure.Button>
          <Disclosure.Panel className="pt-4">
            {children}
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  );

  const FilterContent = () => (
    <div className="space-y-0">
      {/* Category */}
      <FilterSection title="Category">
        <div className="space-y-2">
          {categories.map((cat) => (
            <label key={cat.value} className="flex items-center cursor-pointer group">
              <input
                type="radio"
                name="category"
                value={cat.value}
                checked={filters.category === cat.value}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-slate-600 group-hover:text-slate-900">
                {cat.label}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price">
        <div className="space-y-2">
          {priceRanges.map((range) => (
            <label key={range.value} className="flex items-center cursor-pointer group">
              <input
                type="radio"
                name="price"
                value={range.value}
                checked={
                  range.value === '' 
                    ? !filters.minPrice && !filters.maxPrice
                    : `${filters.minPrice}-${filters.maxPrice}` === range.value
                }
                onChange={(e) => handlePriceChange(e.target.value)}
                className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-slate-600 group-hover:text-slate-900">
                {range.label}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Duration */}
      <FilterSection title="Duration">
        <div className="space-y-2">
          {durations.map((dur) => (
            <label key={dur.value} className="flex items-center cursor-pointer group">
              <input
                type="radio"
                name="duration"
                value={dur.value}
                checked={
                  dur.value === ''
                    ? !filters.minDuration && !filters.maxDuration
                    : `${filters.minDuration}-${filters.maxDuration}` === dur.value
                }
                onChange={(e) => handleDurationChange(e.target.value)}
                className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-slate-600 group-hover:text-slate-900">
                {dur.label}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection title="Rating">
        <div className="space-y-2">
          {ratings.map((rat) => (
            <label key={rat.value} className="flex items-center cursor-pointer group">
              <input
                type="radio"
                name="rating"
                value={rat.value}
                checked={filters.minRating === rat.value}
                onChange={(e) => handleFilterChange('minRating', e.target.value)}
                className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
              />
              <span className="ml-3 text-sm text-slate-600 group-hover:text-slate-900 flex items-center">
                {rat.value && (
                  <span className="flex items-center mr-1">
                    <StarIcon className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </span>
                )}
                {rat.label}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Clear Filters */}
      <div className="pt-4">
        <button
          onClick={clearFilters}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Clear all filters
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile filter button */}
      <div className="lg:hidden mb-4">
        <Button
          variant="secondary"
          onClick={() => setMobileFiltersOpen(true)}
          icon={FunnelIcon}
          className="w-full"
        >
          Filters
        </Button>
      </div>

      {/* Mobile filter dialog */}
      <Transition.Root show={mobileFiltersOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={setMobileFiltersOpen}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 z-50 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="translate-x-full"
            >
              <Dialog.Panel className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white py-4 pb-6 shadow-xl">
                <div className="flex items-center justify-between px-4 pb-4 border-b border-slate-200">
                  <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
                  <button
                    type="button"
                    className="p-2 -mr-2 text-slate-400 hover:text-slate-500"
                    onClick={() => setMobileFiltersOpen(false)}
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <div className="px-4 mt-4">
                  <FilterContent />
                </div>

                <div className="px-4 mt-6">
                  <Button
                    onClick={() => {
                      onApply();
                      setMobileFiltersOpen(false);
                    }}
                    className="w-full"
                  >
                    Apply Filters
                  </Button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Desktop filters */}
      <div className="hidden lg:block">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
        </div>
        <FilterContent />
      </div>

      {/* Sort dropdown (shown on both mobile and desktop) */}
      <div className="mb-6 lg:hidden">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Sort by
        </label>
        <select
          value={filters.sort}
          onChange={(e) => handleFilterChange('sort', e.target.value)}
          className="input-field"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );
};

export { sortOptions };
export default TourFilters;

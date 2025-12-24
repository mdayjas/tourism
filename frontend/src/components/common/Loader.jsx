const sizes = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
};

const Loader = ({ size = 'md', className = '' }) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`${sizes[size]} relative`}>
        <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 animate-spin"></div>
      </div>
    </div>
  );
};

export const PageLoader = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center">
      <Loader size="xl" />
      <p className="mt-4 text-slate-500 animate-pulse">Loading...</p>
    </div>
  );
};

export default Loader;

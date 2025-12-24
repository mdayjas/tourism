import { Link } from 'react-router-dom';
import { 
  MapPinIcon, 
  ClockIcon, 
  StarIcon,
  HeartIcon 
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

const TourCard = ({ tour }) => {
  const {
    _id,
    title,
    city,
    country,
    price,
    duration,
    rating,
    numReviews,
    coverImage,
    category
  } = tour;

  const categoryColors = {
    adventure: 'bg-orange-100 text-orange-700',
    cultural: 'bg-purple-100 text-purple-700',
    food: 'bg-rose-100 text-rose-700',
    nature: 'bg-green-100 text-green-700',
    city: 'bg-blue-100 text-blue-700',
    beach: 'bg-cyan-100 text-cyan-700',
    historical: 'bg-amber-100 text-amber-700',
    wellness: 'bg-teal-100 text-teal-700',
  };

  return (
    <Link to={`/tours/${_id}`} className="group">
      <div className="card h-full">
        {/* Image */}
        <div className="relative overflow-hidden">
          <img
            src={coverImage}
            alt={title}
            className="w-full h-52 object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Category Badge */}
          <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold capitalize ${categoryColors[category] || 'bg-slate-100 text-slate-700'}`}>
            {category}
          </span>
          
          {/* Wishlist Button */}
          <button 
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110"
            onClick={(e) => {
              e.preventDefault();
              // TODO: Add to wishlist
            }}
          >
            <HeartIcon className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Location */}
          <div className="flex items-center text-slate-500 text-sm mb-2">
            <MapPinIcon className="w-4 h-4 mr-1" />
            <span>{city}, {country}</span>
          </div>

          {/* Title */}
          <h3 className="font-display font-semibold text-lg text-slate-900 mb-3 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {title}
          </h3>

          {/* Rating & Duration */}
          <div className="flex items-center justify-between text-sm mb-4">
            <div className="flex items-center">
              <StarSolidIcon className="w-4 h-4 text-amber-400 mr-1" />
              <span className="font-semibold text-slate-900">{rating.toFixed(1)}</span>
              <span className="text-slate-400 ml-1">({numReviews})</span>
            </div>
            <div className="flex items-center text-slate-500">
              <ClockIcon className="w-4 h-4 mr-1" />
              <span>{duration} {duration === 1 ? 'hour' : 'hours'}</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-end justify-between pt-3 border-t border-slate-100">
            <div>
              <span className="text-xs text-slate-500">From</span>
              <p className="text-xl font-bold text-slate-900">
                ₹{price?.toLocaleString('en-IN')}
                <span className="text-sm font-normal text-slate-500"> / person</span>
              </p>
            </div>
            <span className="text-primary-600 font-medium text-sm group-hover:underline">
              View Details
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TourCard;

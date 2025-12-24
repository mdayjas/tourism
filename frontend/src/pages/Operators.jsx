import { useState, useEffect } from 'react';
import { 
  MapPinIcon, 
  PhoneIcon, 
  BuildingOfficeIcon,
  CheckBadgeIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { publicAPI } from '../api/admin.api';
import Loader from '../components/common/Loader';

const Operators = () => {
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOperator, setSelectedOperator] = useState(null);

  useEffect(() => {
    const fetchOperators = async () => {
      try {
        const response = await publicAPI.getAvailableOperators();
        setOperators(response.data || []);
      } catch (error) {
        console.error('Error fetching operators:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOperators();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">
            Our Verified Tour Operators
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Meet our trusted and verified tour operators who are ready to make your travel experience unforgettable.
          </p>
        </div>

        {/* Operators Grid */}
        {operators.length === 0 ? (
          <div className="text-center py-16">
            <UserGroupIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">No Operators Available</h3>
            <p className="text-slate-500">Check back later for available tour operators.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {operators.map((operator) => (
              <div 
                key={operator._id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-shadow p-6 cursor-pointer"
                onClick={() => setSelectedOperator(operator)}
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                    {operator.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900 truncate">
                        {operator.businessName || operator.name}
                      </h3>
                      <CheckBadgeIcon className="w-5 h-5 text-primary-500 flex-shrink-0" />
                    </div>
                    <p className="text-sm text-slate-500">{operator.name}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {operator.phone && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <PhoneIcon className="w-4 h-4 text-slate-400" />
                      <span>{operator.phone}</span>
                    </div>
                  )}
                  {(operator.address?.city || operator.address?.state) && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPinIcon className="w-4 h-4 text-slate-400" />
                      <span>
                        {[operator.address?.city, operator.address?.state]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                    <CheckBadgeIcon className="w-4 h-4" />
                    Verified Operator
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Operator Detail Modal */}
        {selectedOperator && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black/50" onClick={() => setSelectedOperator(null)} />
              <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                <button 
                  onClick={() => setSelectedOperator(null)}
                  className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="text-center mb-6">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                    {selectedOperator.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <h2 className="text-xl font-semibold text-slate-900">
                      {selectedOperator.businessName || selectedOperator.name}
                    </h2>
                    <CheckBadgeIcon className="w-6 h-6 text-primary-500" />
                  </div>
                  <p className="text-slate-500">{selectedOperator.name}</p>
                </div>

                <div className="space-y-4">
                  {selectedOperator.phone && (
                    <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                      <PhoneIcon className="w-5 h-5 text-primary-500" />
                      <div>
                        <p className="text-xs text-slate-500">Phone</p>
                        <p className="font-medium text-slate-900">{selectedOperator.phone}</p>
                      </div>
                    </div>
                  )}

                  {(selectedOperator.address?.city || selectedOperator.address?.state) && (
                    <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                      <MapPinIcon className="w-5 h-5 text-primary-500" />
                      <div>
                        <p className="text-xs text-slate-500">Location</p>
                        <p className="font-medium text-slate-900">
                          {[selectedOperator.address?.city, selectedOperator.address?.state]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedOperator.businessName && (
                    <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                      <BuildingOfficeIcon className="w-5 h-5 text-primary-500" />
                      <div>
                        <p className="text-xs text-slate-500">Business Name</p>
                        <p className="font-medium text-slate-900">{selectedOperator.businessName}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200">
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckBadgeIcon className="w-5 h-5" />
                    <span className="text-sm font-medium">Verified Tour Operator</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    This operator has been verified by our team and is authorized to conduct tours.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Operators;

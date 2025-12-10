import { useState } from 'react'
import { Search as SearchIcon, Calendar, Users, DollarSign, Plane, Hotel, Loader2, AlertCircle, Star, MapPin, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSearchTravel } from '../hooks/useSearch'
import { getErrorMessage } from '../services/api'
import type { SearchResponse, SearchRequest } from '../types/api.types'

const Search = () => {
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    travelers: 1,
    budget: 1000,
    preferences: [] as string[],
  })

  const [results, setResults] = useState<SearchResponse | null>(null)

  const searchMutation = useSearchTravel()

  const preferenceOptions = [
    'Culture', 'Plage', 'Aventure', 'Gastronomie',
    'Nature', 'Shopping', 'Histoire', 'Relaxation',
  ]

  const togglePreference = (pref: string) => {
    setFormData(prev => ({
      ...prev,
      preferences: prev.preferences.includes(pref)
        ? prev.preferences.filter(p => p !== pref)
        : [...prev.preferences, pref]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const request: SearchRequest = {
      destination: formData.destination,
      start_date: formData.startDate,
      end_date: formData.endDate,
      budget: formData.budget,
      travelers: formData.travelers,
      preferences: formData.preferences,
    }

    try {
      const data = await searchMutation.mutateAsync(request)
      setResults(data)
      toast.success('Recherche terminée!')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Search Form */}
        <div>
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Rechercher votre voyage
            </h1>
            <p className="text-gray-600 mb-8">
              L'IA analysera des milliers d'options pour vous proposer les meilleures recommandations.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Destination */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <SearchIcon className="inline h-4 w-4 mr-1" />
                  Destination
                </label>
                <input
                  type="text"
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  placeholder="Paris, Tokyo, New York..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                  disabled={searchMutation.isPending}
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Date de départ
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                    disabled={searchMutation.isPending}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Date de retour
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                    disabled={searchMutation.isPending}
                  />
                </div>
              </div>

              {/* Travelers & Budget */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users className="inline h-4 w-4 mr-1" />
                    Nombre de voyageurs
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={formData.travelers}
                    onChange={(e) => setFormData({ ...formData, travelers: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    disabled={searchMutation.isPending}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="inline h-4 w-4 mr-1" />
                    Budget total (USD)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: parseInt(e.target.value) || 1000 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    disabled={searchMutation.isPending}
                  />
                </div>
              </div>

              {/* Preferences */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Préférences (optionnel)
                </label>
                <div className="flex flex-wrap gap-2">
                  {preferenceOptions.map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => togglePreference(pref)}
                      disabled={searchMutation.isPending}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                        formData.preferences.includes(pref)
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={searchMutation.isPending}
                className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {searchMutation.isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Recherche en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Rechercher avec l'IA
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-blue-50 rounded-lg p-6 border border-blue-100">
            <h3 className="font-semibold text-blue-900 mb-2">Comment fonctionne la recherche IA ?</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>- Analyse de milliers d'options en temps réel</li>
              <li>- Recommandations personnalisées selon vos préférences</li>
              <li>- Optimisation du rapport qualité-prix</li>
              <li>- Options écologiques et responsables prioritaires</li>
            </ul>
          </div>
        </div>

        {/* Results Panel */}
        <div>
          {searchMutation.isPending && (
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 flex flex-col items-center justify-center min-h-[400px]">
              <Loader2 className="h-12 w-12 text-primary-600 animate-spin mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Analyse en cours...</h3>
              <p className="text-gray-600 text-center">
                Notre IA recherche les meilleures options pour votre voyage à {formData.destination}
              </p>
            </div>
          )}

          {searchMutation.isError && (
            <div className="bg-red-50 rounded-2xl shadow-lg p-8 border border-red-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-lg font-semibold text-red-900 mb-2">Erreur de recherche</h3>
                  <p className="text-red-700">{getErrorMessage(searchMutation.error)}</p>
                  <p className="text-sm text-red-600 mt-2">
                    Vérifiez que le backend est en cours d'exécution et que les API keys sont configurées.
                  </p>
                </div>
              </div>
            </div>
          )}

          {results && !searchMutation.isPending && (
            <div className="space-y-6">
              {/* AI Provider Badge */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
                <div className="flex items-center gap-2 text-purple-800">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    Généré par {results.ai_provider} ({results.ai_model})
                  </span>
                </div>
              </div>

              {/* Flights */}
              {results.flights.length > 0 && (
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Plane className="h-5 w-5 text-primary-600" />
                    Vols recommandés
                  </h3>
                  <div className="space-y-3">
                    {results.flights.map((flight, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-gray-900">{flight.airline}</p>
                            <p className="text-sm text-gray-600">{flight.duration} - {flight.stops} escale(s)</p>
                          </div>
                          <p className="text-lg font-bold text-primary-600">${flight.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Hotels */}
              {results.hotels.length > 0 && (
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Hotel className="h-5 w-5 text-primary-600" />
                    Hébergements recommandés
                  </h3>
                  <div className="space-y-3">
                    {results.hotels.map((hotel, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-gray-900">{hotel.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex items-center">
                                <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                                <span className="text-sm text-gray-600 ml-1">{hotel.rating}</span>
                              </div>
                              <span className="text-gray-300">|</span>
                              <div className="flex items-center text-sm text-gray-600">
                                <MapPin className="h-3 w-3 mr-1" />
                                {hotel.location}
                              </div>
                            </div>
                            {hotel.amenities.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {hotel.amenities.slice(0, 4).map((amenity, i) => (
                                  <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                    {amenity}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-primary-600">${hotel.price_per_night}</p>
                            <p className="text-xs text-gray-500">/nuit</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {results.recommendations && (
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommandations IA</h3>
                  <p className="text-gray-700 whitespace-pre-line">{results.recommendations}</p>
                </div>
              )}

              {/* Activities */}
              {results.activities && results.activities.length > 0 && (
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Activités suggérées</h3>
                  <ul className="space-y-2">
                    {results.activities.map((activity, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-primary-600">-</span>
                        <span className="text-gray-700">{activity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Budget Breakdown */}
              {results.budget_breakdown && (
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition du budget</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Vols</span>
                      <span className="font-medium">${results.budget_breakdown.flights}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Hébergement</span>
                      <span className="font-medium">${results.budget_breakdown.accommodation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Activités</span>
                      <span className="font-medium">${results.budget_breakdown.activities}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Nourriture</span>
                      <span className="font-medium">${results.budget_breakdown.food}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Transport local</span>
                      <span className="font-medium">${results.budget_breakdown.transport}</span>
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between">
                      <span className="font-semibold text-gray-900">Total estimé</span>
                      <span className="font-bold text-primary-600">${results.budget_breakdown.total}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {!results && !searchMutation.isPending && !searchMutation.isError && (
            <div className="bg-gray-50 rounded-2xl shadow-lg p-8 border border-gray-200 flex flex-col items-center justify-center min-h-[400px]">
              <SearchIcon className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Prêt à explorer ?</h3>
              <p className="text-gray-500 text-center">
                Remplissez le formulaire et laissez notre IA trouver les meilleures options pour vous.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Search

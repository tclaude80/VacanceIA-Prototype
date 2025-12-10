import { useState } from 'react'
import { Calendar, MapPin, Clock, Loader2, AlertCircle, Sun, Coffee, Utensils, Moon, Sparkles, DollarSign, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { useGenerateItinerary } from '../hooks/useItinerary'
import { getErrorMessage } from '../services/api'
import type { ItineraryResponse, ItineraryRequest, DayPlan } from '../types/api.types'

const Itinerary = () => {
  const [formData, setFormData] = useState({
    destination: '',
    duration: 5,
    interests: [] as string[],
    pace: 'moderate' as 'relaxed' | 'moderate' | 'packed',
    specialRequirements: [] as string[],
  })

  const [results, setResults] = useState<ItineraryResponse | null>(null)
  const [expandedDays, setExpandedDays] = useState<number[]>([])

  const itineraryMutation = useGenerateItinerary()

  const interestOptions = [
    'Culture', 'Histoire', 'Gastronomie', 'Nature',
    'Aventure', 'Plage', 'Shopping', 'Vie nocturne',
    'Art', 'Architecture', 'Musées', 'Sports',
  ]

  const requirementOptions = [
    'Accessible PMR', 'Végétarien', 'Vegan', 'Budget limité',
    'Famille avec enfants', 'Seniors', 'Sans alcool',
  ]

  const toggleInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }))
  }

  const toggleRequirement = (req: string) => {
    setFormData(prev => ({
      ...prev,
      specialRequirements: prev.specialRequirements.includes(req)
        ? prev.specialRequirements.filter(r => r !== req)
        : [...prev.specialRequirements, req]
    }))
  }

  const toggleDayExpanded = (day: number) => {
    setExpandedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const request: ItineraryRequest = {
      destination: formData.destination,
      duration: formData.duration,
      interests: formData.interests,
      pace: formData.pace,
      special_requirements: formData.specialRequirements,
    }

    try {
      const data = await itineraryMutation.mutateAsync(request)
      setResults(data)
      // Expand all days by default
      setExpandedDays(data.daily_plans.map(p => p.day))
      toast.success('Itinéraire généré avec succès!')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const DayCard = ({ plan }: { plan: DayPlan }) => {
    const isExpanded = expandedDays.includes(plan.day)

    return (
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <button
          onClick={() => toggleDayExpanded(plan.day)}
          className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-primary-50 to-primary-100 hover:from-primary-100 hover:to-primary-150 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="bg-primary-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold">
              {plan.day}
            </span>
            <div className="text-left">
              <h4 className="font-semibold text-gray-900">Jour {plan.day}</h4>
              {plan.theme && <p className="text-sm text-primary-700">{plan.theme}</p>}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-primary-600">
              ${plan.estimated_cost}
            </span>
            {isExpanded ? (
              <ChevronUp className="h-5 w-5 text-gray-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-gray-500" />
            )}
          </div>
        </button>

        {isExpanded && (
          <div className="p-6 space-y-4">
            {/* Morning */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Sun className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">Matin</h5>
                <p className="text-gray-600 text-sm">{plan.morning}</p>
              </div>
            </div>

            {/* Lunch */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <Coffee className="h-5 w-5 text-orange-600" />
                </div>
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">Déjeuner</h5>
                <p className="text-gray-600 text-sm">{plan.lunch}</p>
              </div>
            </div>

            {/* Afternoon */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Sun className="h-5 w-5 text-blue-600" />
                </div>
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">Après-midi</h5>
                <p className="text-gray-600 text-sm">{plan.afternoon}</p>
              </div>
            </div>

            {/* Evening */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Moon className="h-5 w-5 text-purple-600" />
                </div>
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">Soirée</h5>
                <p className="text-gray-600 text-sm">{plan.evening}</p>
              </div>
            </div>

            {/* Dinner */}
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Utensils className="h-5 w-5 text-red-600" />
                </div>
              </div>
              <div>
                <h5 className="font-medium text-gray-900 mb-1">Dîner</h5>
                <p className="text-gray-600 text-sm">{plan.dinner}</p>
              </div>
            </div>

            {/* Tips */}
            {plan.tips && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex gap-2 items-start">
                  <Lightbulb className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-600">{plan.tips}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Panel */}
        <div>
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Créer un itinéraire personnalisé
            </h1>
            <p className="text-gray-600 mb-8">
              L'IA génèrera un planning jour par jour adapté à vos intérêts.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Destination */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Destination
                </label>
                <input
                  type="text"
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  placeholder="Kyoto, Marrakech, Rome..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                  disabled={itineraryMutation.isPending}
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="inline h-4 w-4 mr-1" />
                  Durée du séjour (jours)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 5 })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  disabled={itineraryMutation.isPending}
                />
              </div>

              {/* Interests */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Centres d'intérêt
                </label>
                <div className="flex flex-wrap gap-2">
                  {interestOptions.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      disabled={itineraryMutation.isPending}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                        formData.interests.includes(interest)
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pace */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Clock className="inline h-4 w-4 mr-1" />
                  Rythme de voyage
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['relaxed', 'moderate', 'packed'] as const).map((pace) => (
                    <button
                      key={pace}
                      type="button"
                      onClick={() => setFormData({ ...formData, pace })}
                      disabled={itineraryMutation.isPending}
                      className={`px-4 py-3 rounded-lg border-2 transition-colors ${
                        formData.pace === pace
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'bg-white border-gray-300 text-gray-700 hover:border-primary-300'
                      }`}
                    >
                      {pace === 'relaxed' ? 'Relaxé' : pace === 'moderate' ? 'Modéré' : 'Intense'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Requirements */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Besoins particuliers (optionnel)
                </label>
                <div className="flex flex-wrap gap-2">
                  {requirementOptions.map((req) => (
                    <button
                      key={req}
                      type="button"
                      onClick={() => toggleRequirement(req)}
                      disabled={itineraryMutation.isPending}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                        formData.specialRequirements.includes(req)
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {req}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={itineraryMutation.isPending}
                className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {itineraryMutation.isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Générer l'itinéraire avec l'IA
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-900 mb-2">IA Itinéraire Agent</h3>
            <p className="text-sm text-purple-800">
              Notre agent IA créera un planning détaillé incluant :<br />
              - Activités adaptées à vos centres d'intérêt<br />
              - Recommandations de restaurants locaux<br />
              - Optimisation des déplacements<br />
              - Conseils pratiques et astuces locales
            </p>
          </div>
        </div>

        {/* Results Panel */}
        <div>
          {itineraryMutation.isPending && (
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 flex flex-col items-center justify-center min-h-[500px]">
              <Loader2 className="h-12 w-12 text-primary-600 animate-spin mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Création de votre itinéraire...</h3>
              <p className="text-gray-600 text-center">
                Notre IA planifie votre séjour de {formData.duration} jours à {formData.destination}
              </p>
            </div>
          )}

          {itineraryMutation.isError && (
            <div className="bg-red-50 rounded-2xl shadow-lg p-8 border border-red-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-lg font-semibold text-red-900 mb-2">Erreur de génération</h3>
                  <p className="text-red-700">{getErrorMessage(itineraryMutation.error)}</p>
                  <p className="text-sm text-red-600 mt-2">
                    Vérifiez que le backend est en cours d'exécution et que les API keys sont configurées.
                  </p>
                </div>
              </div>
            </div>
          )}

          {results && !itineraryMutation.isPending && (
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

              {/* Overview */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {results.destination} - {results.duration} jours
                </h3>
                <p className="text-gray-600 mb-4">{results.overview}</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-primary-600">
                    <Clock className="h-4 w-4" />
                    Rythme {results.pace === 'relaxed' ? 'relaxé' : results.pace === 'moderate' ? 'modéré' : 'intense'}
                  </span>
                  <span className="flex items-center gap-1 text-green-600">
                    <DollarSign className="h-4 w-4" />
                    Budget estimé: ${results.total_estimated_cost}
                  </span>
                </div>
              </div>

              {/* Daily Plans */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Programme jour par jour</h3>
                {results.daily_plans.map((plan) => (
                  <DayCard key={plan.day} plan={plan} />
                ))}
              </div>

              {/* Packing Suggestions */}
              {results.packing_suggestions && results.packing_suggestions.length > 0 && (
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Liste de bagages suggérée</h3>
                  <div className="flex flex-wrap gap-2">
                    {results.packing_suggestions.map((item, index) => (
                      <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Cultural Notes */}
              {results.cultural_notes && (
                <div className="bg-yellow-50 rounded-2xl shadow-lg p-6 border border-yellow-200">
                  <h3 className="text-lg font-semibold text-yellow-900 mb-2">Notes culturelles</h3>
                  <p className="text-yellow-800 text-sm whitespace-pre-line">{results.cultural_notes}</p>
                </div>
              )}

              {/* Emergency Contacts */}
              {results.emergency_contacts && (
                <div className="bg-red-50 rounded-2xl shadow-lg p-6 border border-red-200">
                  <h3 className="text-lg font-semibold text-red-900 mb-2">Contacts d'urgence</h3>
                  <p className="text-red-800 text-sm whitespace-pre-line">{results.emergency_contacts}</p>
                </div>
              )}
            </div>
          )}

          {!results && !itineraryMutation.isPending && !itineraryMutation.isError && (
            <div className="bg-gray-50 rounded-2xl shadow-lg p-8 border border-gray-200 flex flex-col items-center justify-center min-h-[500px]">
              <Calendar className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Votre itinéraire vous attend</h3>
              <p className="text-gray-500 text-center">
                Remplissez le formulaire et laissez notre IA créer un planning personnalisé pour vous.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Itinerary

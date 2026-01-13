import { useState, useRef, useEffect } from 'react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Plane,
  MapPin,
  Calendar,
  Send,
  Loader2,
  ShoppingBag,
  Star,
  Wifi,
  Coffee,
  Clock,
  Check,
  Menu,
  X,
  DollarSign,
  ChevronRight,
  User,
  Globe,
  Bed
} from 'lucide-react'
import { cn } from '@/lib/utils'

const TRAVEL_AGENT_ID = "6964cabcc57d451439d56c0a"

interface FlightData {
  airline: string
  flight_number: string
  departure: string
  arrival: string
  price: string
  duration: string
  stops: string
}

interface HotelData {
  name: string
  location: string
  price_per_night: string
  total_price: string
  rating: string
  amenities: string[]
}

interface DayItinerary {
  day: string
  activities: string[]
  notes: string
}

interface ItineraryData {
  day_by_day: DayItinerary[]
  total_budget: string
  booking_links: {
    flights: string
    hotels: string
  }
}

interface TravelResult {
  trip_summary: string
  flights: FlightData[]
  hotels: HotelData[]
  itinerary: ItineraryData
  recommendations: string[]
}

interface Message {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  data?: TravelResult
}

interface TripSelection {
  flight?: FlightData
  hotel?: HotelData
}

function FlightCard({ flight, onSelect, isSelected }: { flight: FlightData; onSelect: () => void; isSelected: boolean }) {
  return (
    <Card className={cn("transition-all hover:shadow-lg", isSelected && "ring-2 ring-sky-500")}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-100 rounded-lg flex items-center justify-center">
              <Plane className="h-5 w-5 text-sky-600" />
            </div>
            <div>
              <CardTitle className="text-base">{flight.airline}</CardTitle>
              <CardDescription className="text-xs">{flight.flight_number}</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="bg-sky-50 text-sky-700 hover:bg-sky-100">
            {flight.price}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Departure:</span>
            <span className="font-medium">{flight.departure}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Arrival:</span>
            <span className="font-medium">{flight.arrival}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Duration:</span>
            <span className="font-medium">{flight.duration}</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">Stops:</span>
            <span className="font-medium">{flight.stops}</span>
          </div>
        </div>
        <Button
          onClick={onSelect}
          className={cn(
            "w-full",
            isSelected
              ? "bg-sky-600 hover:bg-sky-700"
              : "bg-white border border-sky-200 text-sky-600 hover:bg-sky-50"
          )}
        >
          {isSelected ? (
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4" />
              Selected
            </div>
          ) : (
            "Select Flight"
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

function HotelCard({ hotel, onSelect, isSelected }: { hotel: HotelData; onSelect: () => void; isSelected: boolean }) {
  const rating = parseFloat(hotel.rating)
  const stars = Math.floor(rating)

  return (
    <Card className={cn("transition-all hover:shadow-lg", isSelected && "ring-2 ring-orange-500")}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{hotel.name}</CardTitle>
            <CardDescription className="text-xs flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" />
              {hotel.location}
            </CardDescription>
          </div>
          <Badge variant="secondary" className="bg-orange-50 text-orange-700 hover:bg-orange-100">
            {hotel.price_per_night}/night
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-1">
          {Array.from({ length: stars }).map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          ))}
          <span className="text-sm text-gray-600 ml-1">{hotel.rating}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {hotel.amenities.slice(0, 3).map((amenity, i) => (
            <Badge key={i} variant="outline" className="text-xs flex items-center gap-1">
              {amenity === 'Free WiFi' && <Wifi className="h-3 w-3" />}
              {amenity === 'Breakfast included' && <Coffee className="h-3 w-3" />}
              {amenity}
            </Badge>
          ))}
        </div>

        <div className="pt-2">
          <p className="text-sm text-gray-600">Total: <span className="font-semibold text-gray-900">{hotel.total_price}</span></p>
        </div>

        <Button
          onClick={onSelect}
          className={cn(
            "w-full",
            isSelected
              ? "bg-orange-600 hover:bg-orange-700"
              : "bg-white border border-orange-200 text-orange-600 hover:bg-orange-50"
          )}
        >
          {isSelected ? (
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4" />
              Selected
            </div>
          ) : (
            "Select Hotel"
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

function TripSummaryDrawer({ selection, result }: { selection: TripSelection; result: TravelResult | null }) {
  const itemCount = (selection.flight ? 1 : 0) + (selection.hotel ? 1 : 0)

  const calculateTotal = () => {
    let total = 0
    if (selection.flight) {
      const flightPrice = parseFloat(selection.flight.price.replace('$', '').replace(',', ''))
      total += flightPrice
    }
    if (selection.hotel) {
      const hotelPrice = parseFloat(selection.hotel.total_price.replace('$', '').replace(',', ''))
      total += hotelPrice
    }
    return total
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="relative">
          <ShoppingBag className="h-4 w-4 mr-2" />
          Trip Summary
          {itemCount > 0 && (
            <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center bg-sky-600">
              {itemCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-sky-600" />
            Your Trip Summary
          </SheetTitle>
          <SheetDescription>
            Review your selections before booking
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {result && (
            <div className="p-4 bg-sky-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-sky-600" />
                <h3 className="font-semibold text-sky-900">Trip Details</h3>
              </div>
              <p className="text-sm text-gray-700">{result.trip_summary}</p>
            </div>
          )}

          {selection.flight ? (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Plane className="h-4 w-4 text-sky-600" />
                <h3 className="font-semibold">Selected Flight</h3>
              </div>
              <Card>
                <CardContent className="pt-4 space-y-2 text-sm">
                  <div className="font-semibold">{selection.flight.airline} {selection.flight.flight_number}</div>
                  <div className="text-gray-600">{selection.flight.departure}</div>
                  <div className="text-gray-600">{selection.flight.arrival}</div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-gray-600">Flight Cost:</span>
                    <span className="font-semibold text-sky-600">{selection.flight.price}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Alert>
              <Plane className="h-4 w-4" />
              <AlertDescription>No flight selected yet</AlertDescription>
            </Alert>
          )}

          {selection.hotel ? (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Bed className="h-4 w-4 text-orange-600" />
                <h3 className="font-semibold">Selected Hotel</h3>
              </div>
              <Card>
                <CardContent className="pt-4 space-y-2 text-sm">
                  <div className="font-semibold">{selection.hotel.name}</div>
                  <div className="text-gray-600 flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {selection.hotel.location}
                  </div>
                  <div className="text-gray-600">{selection.hotel.rating} rating</div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-gray-600">Hotel Cost:</span>
                    <span className="font-semibold text-orange-600">{selection.hotel.total_price}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Alert>
              <Bed className="h-4 w-4" />
              <AlertDescription>No hotel selected yet</AlertDescription>
            </Alert>
          )}

          {itemCount > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-gray-600" />
                  Cost Breakdown
                </h3>
                <div className="space-y-2 text-sm">
                  {selection.flight && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Flights</span>
                      <span>{selection.flight.price}</span>
                    </div>
                  )}
                  {selection.hotel && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Hotel</span>
                      <span>{selection.hotel.total_price}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-semibold text-base">
                    <span>Total</span>
                    <span className="text-sky-600">${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <Button className="w-full bg-sky-600 hover:bg-sky-700">
                  Proceed to Booking
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
                <Button variant="outline" className="w-full">
                  Modify Trip
                </Button>
              </div>
            </>
          )}

          {result && result.recommendations && result.recommendations.length > 0 && (
            <div className="pt-4 border-t">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                Recommendations
              </h3>
              <ul className="space-y-2">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="text-sm text-gray-600 flex gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'agent',
      content: 'Welcome to TripMate AI! I\'m your personal travel assistant.\n\nTell me about your trip and I\'ll help you plan:\n• Flight options with prices and schedules\n• Hotel recommendations that match your budget\n• Day-by-day itinerary with activities\n• Travel tips and recommendations\n\nJust describe where you want to go, when, and your budget!',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TravelResult | null>(null)
  const [selection, setSelection] = useState<TripSelection>({})
  const [showResults, setShowResults] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const userInput = input
    setInput('')
    setLoading(true)
    setError(null)

    try {
      const response = await callAIAgent(userInput, TRAVEL_AGENT_ID)

      if (response.success && response.response) {
        const agentData = response.response.result as TravelResult

        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'agent',
          content: agentData.trip_summary || 'I\'ve found some great options for your trip!',
          timestamp: new Date(),
          data: agentData
        }

        setMessages(prev => [...prev, agentMessage])
        setResult(agentData)
        setShowResults(true)
      } else {
        setError(response.error || 'Failed to get response from agent')
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'agent',
          content: 'I apologize, but I encountered an error while planning your trip. Could you please try again with your trip details?',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Network error'
      setError(errorMsg)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: 'Network error. Please check your connection and try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleQuickAction = (action: string) => {
    setInput(action)
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-sky-50 to-orange-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-orange-500 rounded-lg flex items-center justify-center">
            <Plane className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">TripMate AI</h1>
            <p className="text-xs text-gray-500">Your AI Travel Assistant</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <TripSummaryDrawer selection={selection} result={result} />

          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <Button variant="ghost" size="icon" className="hidden lg:flex">
            <User className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 p-4">
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.role === 'agent' && (
                    <Avatar className="h-8 w-8 bg-gradient-to-br from-sky-500 to-orange-500">
                      <AvatarFallback className="text-white text-xs">AI</AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "rounded-lg px-4 py-2",
                      message.role === 'user'
                        ? 'bg-sky-600 text-white max-w-[80%]'
                        : 'bg-white border border-gray-200 text-gray-900 max-w-[85%]'
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>

                    {message.role === 'agent' && message.data && (
                      <div className="mt-4 space-y-4">
                        {message.data.flights && message.data.flights.length > 0 && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm font-semibold text-sky-700">
                              <Plane className="h-4 w-4" />
                              Flight Options ({message.data.flights.length})
                            </div>
                            <div className="space-y-2">
                              {message.data.flights.map((flight, idx) => (
                                <div key={idx} className="bg-sky-50 rounded-lg p-3 text-xs space-y-2 border border-sky-100">
                                  <div className="flex items-center justify-between">
                                    <div className="font-semibold text-gray-900">{flight.airline}</div>
                                    <Badge className="bg-sky-600 text-white">{flight.price}</Badge>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-gray-600">
                                    <div className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      <span>{flight.departure}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      <span>{flight.arrival}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      <span>{flight.duration}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Globe className="h-3 w-3" />
                                      <span>{flight.stops}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {message.data.hotels && message.data.hotels.length > 0 && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm font-semibold text-orange-700">
                              <Bed className="h-4 w-4" />
                              Hotel Options ({message.data.hotels.length})
                            </div>
                            <div className="space-y-2">
                              {message.data.hotels.map((hotel, idx) => (
                                <div key={idx} className="bg-orange-50 rounded-lg p-3 text-xs space-y-2 border border-orange-100">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <div className="font-semibold text-gray-900">{hotel.name}</div>
                                      <div className="flex items-center gap-1 mt-1">
                                        {Array.from({ length: Math.floor(parseFloat(hotel.rating)) }).map((_, i) => (
                                          <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                        ))}
                                        <span className="text-gray-600 ml-1">{hotel.rating}</span>
                                      </div>
                                    </div>
                                    <Badge className="bg-orange-600 text-white">{hotel.price_per_night}/night</Badge>
                                  </div>
                                  <div className="flex items-center gap-1 text-gray-600">
                                    <MapPin className="h-3 w-3" />
                                    <span>{hotel.location}</span>
                                  </div>
                                  <div className="text-gray-600">
                                    Total: <span className="font-semibold">{hotel.total_price}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {message.data.itinerary && message.data.itinerary.day_by_day && message.data.itinerary.day_by_day.length > 0 && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                              <Calendar className="h-4 w-4" />
                              Day-by-Day Itinerary
                            </div>
                            <div className="space-y-2">
                              {message.data.itinerary.day_by_day.map((day, idx) => (
                                <div key={idx} className="bg-gray-50 rounded-lg p-3 text-xs border border-gray-200">
                                  <div className="font-semibold text-gray-900 mb-2">{day.day}</div>
                                  <ul className="space-y-1 text-gray-600">
                                    {day.activities.map((activity, i) => (
                                      <li key={i} className="flex items-start gap-2">
                                        <ChevronRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                        <span>{activity}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {message.data.recommendations && message.data.recommendations.length > 0 && (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                              <Star className="h-4 w-4" />
                              Travel Tips
                            </div>
                            <ul className="space-y-1 text-xs text-gray-600">
                              {message.data.recommendations.map((rec, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <Check className="h-3 w-3 mt-0.5 flex-shrink-0 text-green-600" />
                                  <span>{rec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {message.data.itinerary && message.data.itinerary.total_budget && (
                          <div className="pt-2 border-t border-gray-200">
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-semibold text-gray-700">Estimated Total Budget:</span>
                              <Badge className="bg-green-600 text-white">{message.data.itinerary.total_budget}</Badge>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <p className={cn(
                      "text-xs mt-2",
                      message.role === 'user' ? 'text-sky-100' : 'text-gray-400'
                    )}>
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  {message.role === 'user' && (
                    <Avatar className="h-8 w-8 bg-gray-200">
                      <AvatarFallback className="text-gray-600 text-xs">
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex gap-3 justify-start">
                  <Avatar className="h-8 w-8 bg-gradient-to-br from-sky-500 to-orange-500">
                    <AvatarFallback className="text-white text-xs">AI</AvatarFallback>
                  </Avatar>
                  <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
                      <span className="text-sm text-gray-600">Planning your trip...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {error && (
            <div className="border-t border-gray-200 bg-red-50 px-4 py-2">
              <div className="max-w-3xl mx-auto">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            </div>
          )}

          <div className="border-t border-gray-200 bg-white px-4 py-2">
            <div className="max-w-3xl mx-auto flex gap-2 overflow-x-auto pb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction('Find me flights to Paris for 2 people')}
                className="whitespace-nowrap flex items-center gap-1"
              >
                <Plane className="h-3 w-3" />
                Search Flights
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction('Find hotels in Paris with breakfast included')}
                className="whitespace-nowrap flex items-center gap-1"
              >
                <Bed className="h-3 w-3" />
                Find Hotels
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction('Plan a 5-day trip to Paris for 2 people, budget $3000')}
                className="whitespace-nowrap flex items-center gap-1"
              >
                <Calendar className="h-3 w-3" />
                Complete Trip
              </Button>
            </div>
          </div>

          <div className="border-t border-gray-200 bg-white p-4">
            <div className="max-w-3xl mx-auto flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Describe your dream trip... (e.g., '5-day trip to Paris for 2 people in July, budget $3000')"
                className="flex-1"
                disabled={loading}
              />
              <Button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="bg-sky-600 hover:bg-sky-700"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {showResults && result && (
          <div className="hidden lg:block w-[400px] border-l border-gray-200 bg-white overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Results</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowResults(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Tabs defaultValue="flights" className="flex-1 flex flex-col">
              <TabsList className="mx-4 mt-2">
                <TabsTrigger value="flights" className="flex-1">
                  <Plane className="h-4 w-4 mr-2" />
                  Flights
                  {result.flights && result.flights.length > 0 && (
                    <Badge className="ml-2 bg-sky-100 text-sky-700 hover:bg-sky-100">
                      {result.flights.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="hotels" className="flex-1">
                  <Bed className="h-4 w-4 mr-2" />
                  Hotels
                  {result.hotels && result.hotels.length > 0 && (
                    <Badge className="ml-2 bg-orange-100 text-orange-700 hover:bg-orange-100">
                      {result.hotels.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="itinerary" className="flex-1">
                  <Calendar className="h-4 w-4 mr-2" />
                  Plan
                </TabsTrigger>
              </TabsList>

              <TabsContent value="flights" className="flex-1 mt-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  <div className="space-y-3">
                    {result.flights && result.flights.map((flight, index) => (
                      <FlightCard
                        key={index}
                        flight={flight}
                        onSelect={() => setSelection(prev => ({ ...prev, flight }))}
                        isSelected={selection.flight?.flight_number === flight.flight_number}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="hotels" className="flex-1 mt-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  <div className="space-y-3">
                    {result.hotels && result.hotels.map((hotel, index) => (
                      <HotelCard
                        key={index}
                        hotel={hotel}
                        onSelect={() => setSelection(prev => ({ ...prev, hotel }))}
                        isSelected={selection.hotel?.name === hotel.name}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="itinerary" className="flex-1 mt-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  <div className="space-y-4">
                    {result.itinerary && (
                      <>
                        <Card className="bg-gradient-to-br from-sky-50 to-orange-50">
                          <CardContent className="pt-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-semibold text-gray-700">Total Budget</span>
                              <span className="text-xl font-bold text-sky-600">
                                {result.itinerary.total_budget}
                              </span>
                            </div>
                          </CardContent>
                        </Card>

                        {result.itinerary.day_by_day && result.itinerary.day_by_day.map((day, index) => (
                          <Card key={index}>
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-sky-600" />
                                {day.day}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                              <ul className="space-y-1">
                                {day.activities.map((activity, i) => (
                                  <li key={i} className="text-sm flex gap-2">
                                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                                    <span className="text-gray-700">{activity}</span>
                                  </li>
                                ))}
                              </ul>
                              {day.notes && (
                                <p className="text-xs text-gray-500 italic pt-2 border-t">
                                  {day.notes}
                                </p>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>

      {showResults && result && (
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetContent side="bottom" className="h-[80vh] lg:hidden">
            <SheetHeader>
              <SheetTitle>Your Travel Options</SheetTitle>
              <SheetDescription>Browse flights, hotels, and itinerary</SheetDescription>
            </SheetHeader>

            <Tabs defaultValue="flights" className="mt-4">
              <TabsList className="w-full">
                <TabsTrigger value="flights" className="flex-1">
                  <Plane className="h-4 w-4 mr-1" />
                  Flights
                </TabsTrigger>
                <TabsTrigger value="hotels" className="flex-1">
                  <Bed className="h-4 w-4 mr-1" />
                  Hotels
                </TabsTrigger>
                <TabsTrigger value="itinerary" className="flex-1">
                  <Calendar className="h-4 w-4 mr-1" />
                  Plan
                </TabsTrigger>
              </TabsList>

              <TabsContent value="flights">
                <ScrollArea className="h-[60vh]">
                  <div className="space-y-3 pr-4">
                    {result.flights && result.flights.map((flight, index) => (
                      <FlightCard
                        key={index}
                        flight={flight}
                        onSelect={() => {
                          setSelection(prev => ({ ...prev, flight }))
                          setMobileMenuOpen(false)
                        }}
                        isSelected={selection.flight?.flight_number === flight.flight_number}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="hotels">
                <ScrollArea className="h-[60vh]">
                  <div className="space-y-3 pr-4">
                    {result.hotels && result.hotels.map((hotel, index) => (
                      <HotelCard
                        key={index}
                        hotel={hotel}
                        onSelect={() => {
                          setSelection(prev => ({ ...prev, hotel }))
                          setMobileMenuOpen(false)
                        }}
                        isSelected={selection.hotel?.name === hotel.name}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="itinerary">
                <ScrollArea className="h-[60vh]">
                  <div className="space-y-4 pr-4">
                    {result.itinerary && (
                      <>
                        <Card className="bg-gradient-to-br from-sky-50 to-orange-50">
                          <CardContent className="pt-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-semibold text-gray-700">Total Budget</span>
                              <span className="text-xl font-bold text-sky-600">
                                {result.itinerary.total_budget}
                              </span>
                            </div>
                          </CardContent>
                        </Card>

                        {result.itinerary.day_by_day && result.itinerary.day_by_day.map((day, index) => (
                          <Card key={index}>
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-sky-600" />
                                {day.day}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                              <ul className="space-y-1">
                                {day.activities.map((activity, i) => (
                                  <li key={i} className="text-sm flex gap-2">
                                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                                    <span className="text-gray-700">{activity}</span>
                                  </li>
                                ))}
                              </ul>
                              {day.notes && (
                                <p className="text-xs text-gray-500 italic pt-2 border-t">
                                  {day.notes}
                                </p>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}

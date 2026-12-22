// Sample destinations and places. Prices are rough estimates in each city's local currency.
// x / y place each spot on the illustrated map (percent from the left / top).

export type Category = 'stay' | 'food' | 'coffee' | 'culture' | 'outdoors'

export type Place = {
  id: string
  title: string
  area: string
  category: Category
  /** For stays this is the price per night; for everything else, per person. */
  price: number
  duration: string
  /** Suggested start time, 24-hour HH:MM. */
  bestTime: string
  blurb: string
  x: number
  y: number
}

export type Destination = {
  id: string
  city: string
  country: string
  code: string
  currency: 'EUR' | 'JPY' | 'INR' | 'USD'
  timezone: string
  tagline: string
  description: string
  bestFor: string
  defaultDays: number
  suggestedBudget: number
  art: [string, string, string]
  places: Place[]
  /** A ready-made plan: [place id, day index, start time]. */
  starterPlan: [string, number, string][]
}

export const destinations: Destination[] = [
  {
    id: 'lisbon', city: 'Lisbon', country: 'Portugal', code: 'PT', currency: 'EUR', timezone: 'UTC +0 / +1',
    tagline: 'at your pace.', description: 'Tiled streets, slow lunches and the sea breeze off the Tagus.', bestFor: 'Long weekends',
    defaultDays: 3, suggestedBudget: 650, art: ['#f2d49d', '#e89b72', '#679a8e'],
    places: [
      { id: 'lis-casa', title: 'Check in at Casa do Pátio', area: 'Alfama · Boutique stay', category: 'stay', price: 145, duration: 'Overnight', bestTime: '15:00', blurb: 'A quiet courtyard guesthouse a short walk from the castle.', x: 64, y: 40 },
      { id: 'lis-tram', title: 'Ride the yellow tram 28', area: 'Martim Moniz → Graça', category: 'outdoors', price: 3, duration: '45 min', bestTime: '17:30', blurb: 'The classic rattling climb through the old town.', x: 55, y: 30 },
      { id: 'lis-tasca', title: 'Petiscos at a tasca in Alfama', area: 'Alfama · Portuguese', category: 'food', price: 35, duration: '1.5 hours', bestTime: '20:00', blurb: 'Small plates, grilled sardines and vinho verde.', x: 68, y: 52 },
      { id: 'lis-graca', title: 'Sunrise at Miradouro da Graça', area: 'Graça · Viewpoint', category: 'outdoors', price: 0, duration: '1 hour', bestTime: '08:00', blurb: 'Red rooftops, the river and hardly anyone else.', x: 60, y: 20 },
      { id: 'lis-nata', title: 'Pastéis de nata at Manteigaria', area: 'Chiado · Bakery', category: 'coffee', price: 6, duration: '30 min', bestTime: '10:00', blurb: 'Still-warm custard tarts and a bica.', x: 44, y: 46 },
      { id: 'lis-jeronimos', title: 'Jerónimos Monastery', area: 'Belém · Landmark', category: 'culture', price: 18, duration: '2 hours', bestTime: '11:00', blurb: 'Manueline cloisters carved like lace.', x: 12, y: 62 },
      { id: 'lis-maat', title: 'MAAT riverside galleries', area: 'Belém · Contemporary art', category: 'culture', price: 15, duration: '1.5 hours', bestTime: '14:30', blurb: 'Walk over the wave-shaped roof, then head inside.', x: 22, y: 72 },
      { id: 'lis-timeout', title: 'Lunch at Time Out Market', area: 'Cais do Sodré · Food hall', category: 'food', price: 20, duration: '1 hour', bestTime: '13:00', blurb: 'Dozens of local chefs under one roof.', x: 38, y: 64 },
      { id: 'lis-sail', title: 'Sunset sail on the Tagus', area: 'Doca de Santo Amaro · On the water', category: 'outdoors', price: 40, duration: '2 hours', bestTime: '18:30', blurb: 'Golden hour under the 25 de Abril bridge.', x: 28, y: 80 },
    ],
    starterPlan: [['lis-casa', 0, '15:00'], ['lis-tram', 0, '17:30'], ['lis-tasca', 0, '20:00'], ['lis-graca', 1, '08:00'], ['lis-nata', 1, '10:00'], ['lis-jeronimos', 1, '11:00'], ['lis-sail', 1, '18:30'], ['lis-timeout', 2, '13:00']],
  },
  {
    id: 'paris', city: 'Paris', country: 'France', code: 'FR', currency: 'EUR', timezone: 'UTC +1 / +2',
    tagline: 'one café at a time.', description: 'Museums in the morning, bistros at night and long walks along the Seine.', bestFor: 'Art & food lovers',
    defaultDays: 4, suggestedBudget: 1100, art: ['#e8d3c4', '#b98fa2', '#56627f'],
    places: [
      { id: 'par-hotel', title: 'Check in near Le Marais', area: 'Le Marais · Hotel', category: 'stay', price: 190, duration: 'Overnight', bestTime: '15:00', blurb: 'Leafy squares, galleries and falafel on Rue des Rosiers.', x: 62, y: 42 },
      { id: 'par-croissant', title: 'Croissant and café crème', area: 'Saint-Germain · Café', category: 'coffee', price: 8, duration: '30 min', bestTime: '08:30', blurb: 'A terrace seat and a buttery croissant.', x: 46, y: 60 },
      { id: 'par-louvre', title: 'The Louvre', area: '1st arrondissement · Museum', category: 'culture', price: 22, duration: '3 hours', bestTime: '09:00', blurb: 'Book a timed slot and pick one wing to explore.', x: 48, y: 44 },
      { id: 'par-orsay', title: "Musée d'Orsay", area: '7th arrondissement · Museum', category: 'culture', price: 16, duration: '2 hours', bestTime: '14:30', blurb: 'Impressionists inside a grand old railway station.', x: 40, y: 52 },
      { id: 'par-seine', title: 'Picnic on the Seine', area: 'Île Saint-Louis · Riverside', category: 'food', price: 18, duration: '1.5 hours', bestTime: '13:00', blurb: 'Baguette, cheese and a view of Notre-Dame.', x: 58, y: 56 },
      { id: 'par-montmartre', title: 'Wander Montmartre and Sacré-Cœur', area: '18th arrondissement · Hilltop', category: 'outdoors', price: 0, duration: '2 hours', bestTime: '10:00', blurb: 'Painters, steep lanes and the best free view in town.', x: 52, y: 14 },
      { id: 'par-eiffel', title: 'Eiffel Tower summit', area: 'Champ de Mars · Landmark', category: 'culture', price: 36, duration: '2 hours', bestTime: '18:00', blurb: 'Go up for sunset, stay for the sparkle on the hour.', x: 18, y: 50 },
      { id: 'par-bistro', title: 'Dinner at a neighbourhood bistro', area: 'Le Marais · French', category: 'food', price: 45, duration: '2 hours', bestTime: '20:00', blurb: 'Steak frites, a carafe of red and no rush.', x: 66, y: 38 },
      { id: 'par-cruise', title: 'Evening river cruise', area: "Pont de l'Alma · On the water", category: 'outdoors', price: 17, duration: '1 hour', bestTime: '21:30', blurb: 'The city lit up from the water.', x: 26, y: 46 },
    ],
    starterPlan: [['par-hotel', 0, '15:00'], ['par-seine', 0, '17:00'], ['par-bistro', 0, '20:00'], ['par-croissant', 1, '08:30'], ['par-louvre', 1, '09:30'], ['par-eiffel', 1, '18:00'], ['par-montmartre', 2, '10:00'], ['par-orsay', 2, '14:30'], ['par-cruise', 2, '21:30']],
  },
  {
    id: 'kyoto', city: 'Kyoto', country: 'Japan', code: 'JP', currency: 'JPY', timezone: 'UTC +9',
    tagline: 'between the temples.', description: 'Torii gates at dawn, matcha in the afternoon and lantern-lit lanes after dark.', bestFor: 'Culture & calm',
    defaultDays: 4, suggestedBudget: 160000, art: ['#f0c9b5', '#d9786b', '#4f6a72'],
    places: [
      { id: 'kyo-machiya', title: 'Check in at a machiya guesthouse', area: 'Gion · Traditional stay', category: 'stay', price: 22000, duration: 'Overnight', bestTime: '15:00', blurb: 'A restored wooden townhouse with tatami rooms.', x: 64, y: 44 },
      { id: 'kyo-inari', title: 'Fushimi Inari torii gates', area: 'Fushimi · Shrine', category: 'outdoors', price: 0, duration: '2.5 hours', bestTime: '07:30', blurb: 'Thousands of vermilion gates. Go early for quiet paths.', x: 62, y: 84 },
      { id: 'kyo-kinkakuji', title: 'Kinkaku-ji, the Golden Pavilion', area: 'Kita · Temple', category: 'culture', price: 500, duration: '1 hour', bestTime: '09:30', blurb: 'Gold leaf mirrored in a still pond.', x: 30, y: 14 },
      { id: 'kyo-arashiyama', title: 'Arashiyama bamboo grove', area: 'Arashiyama · Forest walk', category: 'outdoors', price: 0, duration: '1.5 hours', bestTime: '08:00', blurb: 'Towering bamboo that creaks in the wind.', x: 8, y: 40 },
      { id: 'kyo-nishiki', title: 'Graze Nishiki Market', area: 'Nakagyo · Food market', category: 'food', price: 3000, duration: '1.5 hours', bestTime: '11:30', blurb: 'Pickles, tamagoyaki and skewers along a narrow arcade.', x: 50, y: 46 },
      { id: 'kyo-tea', title: 'Tea ceremony in Gion', area: 'Gion · Tea house', category: 'culture', price: 4500, duration: '1 hour', bestTime: '16:00', blurb: 'Learn the quiet ritual of whisking matcha.', x: 68, y: 50 },
      { id: 'kyo-uji', title: 'Matcha tasting in Uji', area: 'Uji · Tea town', category: 'coffee', price: 1800, duration: '2 hours', bestTime: '14:00', blurb: "Japan's tea capital, a short train ride south.", x: 74, y: 94 },
      { id: 'kyo-kiyomizu', title: 'Kiyomizu-dera at dusk', area: 'Higashiyama · Temple', category: 'culture', price: 500, duration: '1.5 hours', bestTime: '17:00', blurb: 'The wooden stage glowing over the city.', x: 74, y: 58 },
      { id: 'kyo-kaiseki', title: 'Kaiseki dinner in Pontocho', area: 'Pontocho · Japanese', category: 'food', price: 12000, duration: '2 hours', bestTime: '19:00', blurb: 'A seasonal multi-course meal by the river.', x: 58, y: 48 },
    ],
    starterPlan: [['kyo-machiya', 0, '15:00'], ['kyo-tea', 0, '16:30'], ['kyo-kaiseki', 0, '19:00'], ['kyo-inari', 1, '07:30'], ['kyo-nishiki', 1, '11:30'], ['kyo-kiyomizu', 1, '17:00'], ['kyo-arashiyama', 2, '08:00'], ['kyo-kinkakuji', 2, '11:00'], ['kyo-uji', 3, '10:00']],
  },
  {
    id: 'jaipur', city: 'Jaipur', country: 'India', code: 'IN', currency: 'INR', timezone: 'UTC +5:30',
    tagline: 'in pink and gold.', description: 'Hilltop forts, busy bazaars and slow Rajasthani dinners in the Pink City.', bestFor: 'Forts & bazaars',
    defaultDays: 3, suggestedBudget: 30000, art: ['#f4c7a6', '#e0817b', '#9c5a6e'],
    places: [
      { id: 'jai-haveli', title: 'Check in at a heritage haveli', area: 'Old City · Heritage stay', category: 'stay', price: 6500, duration: 'Overnight', bestTime: '14:00', blurb: 'Painted courtyards and a rooftop with a view.', x: 56, y: 52 },
      { id: 'jai-amber', title: 'Amber Fort', area: 'Amer · Hilltop fort', category: 'culture', price: 200, duration: '3 hours', bestTime: '08:30', blurb: 'Mirror halls and ramparts above Maota Lake.', x: 62, y: 10 },
      { id: 'jai-hawa', title: 'Hawa Mahal', area: 'Badi Chaupar · Palace', category: 'culture', price: 50, duration: '45 min', bestTime: '08:00', blurb: 'The honeycomb façade, best in early light.', x: 60, y: 46 },
      { id: 'jai-palace', title: 'City Palace', area: 'Old City · Royal palace', category: 'culture', price: 300, duration: '2 hours', bestTime: '11:00', blurb: 'Courtyards, peacock gates and royal costumes.', x: 54, y: 42 },
      { id: 'jai-jantar', title: 'Jantar Mantar observatory', area: 'Old City · UNESCO site', category: 'culture', price: 50, duration: '1 hour', bestTime: '13:30', blurb: 'Giant 18th-century stone instruments for reading the sky.', x: 50, y: 46 },
      { id: 'jai-lassi', title: 'Lassi on MI Road', area: 'MI Road · Drinks', category: 'coffee', price: 80, duration: '20 min', bestTime: '16:00', blurb: 'Thick, creamy lassi served in a clay cup.', x: 40, y: 60 },
      { id: 'jai-bazaar', title: 'Shop Johari and Bapu Bazaar', area: 'Old City · Markets', category: 'outdoors', price: 1500, duration: '2 hours', bestTime: '17:00', blurb: 'Block prints, jootis and silver. Bargain gently.', x: 52, y: 56 },
      { id: 'jai-nahargarh', title: 'Sunset at Nahargarh Fort', area: 'Aravalli hills · Viewpoint', category: 'outdoors', price: 200, duration: '2 hours', bestTime: '17:30', blurb: 'The whole city turning gold below you.', x: 44, y: 24 },
      { id: 'jai-thali', title: 'Rajasthani thali dinner', area: 'C-Scheme · Rajasthani', category: 'food', price: 900, duration: '1.5 hours', bestTime: '20:00', blurb: 'Dal baati churma and refills until you say stop.', x: 36, y: 70 },
    ],
    starterPlan: [['jai-haveli', 0, '14:00'], ['jai-lassi', 0, '16:00'], ['jai-bazaar', 0, '17:00'], ['jai-thali', 0, '20:00'], ['jai-amber', 1, '08:30'], ['jai-palace', 1, '13:00'], ['jai-nahargarh', 1, '17:30'], ['jai-hawa', 2, '08:00'], ['jai-jantar', 2, '10:00']],
  },
  {
    id: 'goa', city: 'Goa', country: 'India', code: 'IN', currency: 'INR', timezone: 'UTC +5:30',
    tagline: 'slow and salty.', description: 'Beach mornings, Portuguese lanes and fish curry with a sunset.', bestFor: 'Beaches & unwinding',
    defaultDays: 4, suggestedBudget: 35000, art: ['#f7dc9a', '#73b5a8', '#2f6f73'],
    places: [
      { id: 'goa-villa', title: 'Check in at a Portuguese-style villa', area: 'Assagao · Villa stay', category: 'stay', price: 5500, duration: 'Overnight', bestTime: '13:00', blurb: 'Red-tiled roof, a pool and a hammock.', x: 40, y: 18 },
      { id: 'goa-fontainhas', title: 'Stroll the Latin Quarter', area: 'Fontainhas, Panaji · Heritage walk', category: 'outdoors', price: 0, duration: '1.5 hours', bestTime: '09:30', blurb: 'Yellow and blue houses with balconies.', x: 48, y: 40 },
      { id: 'goa-bomjesus', title: 'Basilica of Bom Jesus', area: 'Old Goa · Church', category: 'culture', price: 0, duration: '1 hour', bestTime: '11:00', blurb: 'A 16th-century baroque landmark.', x: 62, y: 42 },
      { id: 'goa-thali', title: 'Goan fish thali lunch', area: 'Panaji · Goan', category: 'food', price: 450, duration: '1 hour', bestTime: '13:00', blurb: 'Kingfish, curry, rice and sol kadhi.', x: 46, y: 44 },
      { id: 'goa-spice', title: 'Spice plantation tour', area: 'Ponda · Farm visit', category: 'culture', price: 1200, duration: '3 hours', bestTime: '10:30', blurb: 'Cardamom, pepper and a buffet lunch.', x: 72, y: 56 },
      { id: 'goa-dolphin', title: 'Dolphin-spotting boat trip', area: 'Sinquerim · On the water', category: 'outdoors', price: 800, duration: '1.5 hours', bestTime: '08:00', blurb: 'Early mornings are calmest.', x: 26, y: 34 },
      { id: 'goa-palolem', title: 'Beach day at Palolem', area: 'Canacona · Beach', category: 'outdoors', price: 0, duration: '4 hours', bestTime: '10:00', blurb: 'A calm crescent bay for swimming and kayaking.', x: 70, y: 92 },
      { id: 'goa-chapora', title: 'Sunset at Chapora Fort', area: 'Vagator · Viewpoint', category: 'outdoors', price: 0, duration: '1 hour', bestTime: '17:30', blurb: 'Clifftop ruins over the Arabian Sea.', x: 30, y: 10 },
      { id: 'goa-market', title: 'Saturday night market', area: 'Arpora · Night market', category: 'food', price: 1000, duration: '2 hours', bestTime: '19:00', blurb: 'Street food, live music and stalls till late.', x: 34, y: 22 },
    ],
    starterPlan: [['goa-villa', 0, '13:00'], ['goa-chapora', 0, '17:30'], ['goa-market', 0, '19:30'], ['goa-dolphin', 1, '08:00'], ['goa-fontainhas', 1, '10:30'], ['goa-thali', 1, '13:00'], ['goa-bomjesus', 1, '15:00'], ['goa-spice', 2, '10:30'], ['goa-palolem', 3, '10:00']],
  },
  {
    id: 'new-york', city: 'New York', country: 'United States', code: 'US', currency: 'USD', timezone: 'UTC −5 / −4',
    tagline: 'block by block.', description: 'Bagels, big museums, park bikes and a Broadway night.', bestFor: 'City energy',
    defaultDays: 4, suggestedBudget: 1800, art: ['#c9d6e3', '#7b93b5', '#3b4a6b'],
    places: [
      { id: 'nyc-hotel', title: 'Check in in the West Village', area: 'West Village · Hotel', category: 'stay', price: 280, duration: 'Overnight', bestTime: '15:00', blurb: 'Brownstones, tree-lined streets and corner cafés.', x: 36, y: 66 },
      { id: 'nyc-bagel', title: 'Bagel breakfast', area: 'Lower East Side · Deli', category: 'coffee', price: 14, duration: '30 min', bestTime: '08:30', blurb: 'Everything bagel, scallion cream cheese and lox.', x: 54, y: 74 },
      { id: 'nyc-highline', title: 'Walk the High Line', area: 'Chelsea · Elevated park', category: 'outdoors', price: 0, duration: '1.5 hours', bestTime: '10:00', blurb: 'A garden walk on an old rail line.', x: 30, y: 56 },
      { id: 'nyc-met', title: 'The Met', area: 'Upper East Side · Museum', category: 'culture', price: 30, duration: '3 hours', bestTime: '11:00', blurb: 'Five thousand years of art. Pick two galleries and wander.', x: 60, y: 22 },
      { id: 'nyc-pizza', title: 'Pizza slice crawl', area: 'Greenwich Village · Pizza', category: 'food', price: 18, duration: '1 hour', bestTime: '13:00', blurb: 'Three classic slice shops within a few blocks.', x: 42, y: 70 },
      { id: 'nyc-central', title: 'Bike through Central Park', area: 'Central Park · Bike rental', category: 'outdoors', price: 25, duration: '2 hours', bestTime: '14:30', blurb: 'Loop past Bethesda Fountain and the Reservoir.', x: 52, y: 26 },
      { id: 'nyc-brooklyn', title: 'Walk the Brooklyn Bridge', area: 'DUMBO · Landmark', category: 'outdoors', price: 0, duration: '1 hour', bestTime: '17:00', blurb: 'Start in Manhattan and end with the skyline view.', x: 64, y: 88 },
      { id: 'nyc-rock', title: 'Top of the Rock at sunset', area: 'Midtown · Observation deck', category: 'culture', price: 45, duration: '1 hour', bestTime: '18:00', blurb: 'Central Park on one side, the Empire State Building on the other.', x: 48, y: 42 },
      { id: 'nyc-broadway', title: 'Broadway show', area: 'Theater District · Musical', category: 'culture', price: 150, duration: '2.5 hours', bestTime: '19:30', blurb: 'Try the same-day ticket booth for deals.', x: 44, y: 46 },
    ],
    starterPlan: [['nyc-hotel', 0, '15:00'], ['nyc-pizza', 0, '17:00'], ['nyc-broadway', 0, '19:30'], ['nyc-bagel', 1, '08:30'], ['nyc-met', 1, '10:00'], ['nyc-central', 1, '14:30'], ['nyc-rock', 1, '18:00'], ['nyc-highline', 2, '10:00'], ['nyc-brooklyn', 2, '17:00']],
  },
]

export const destinationById = (id: string) => destinations.find((destination) => destination.id === id)

const SUPABASE_URL = 'https://ubjmnbcqcwdkayehgyma.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_1oQ0aDcM5qOe9VZVVVBkkg_qH8OrExr';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let state = {
  user: null,
  currentTab: 'home',
  searchQuery: '',
  selectedCategory: 'Todos',
  authView: 'login',
  items: [],
  shoppingList: []
};

const RECIPES_DB = [
  {
    id: 'r1',
    title: 'Omelete Recheado de Queijo',
    time: '10 min',
    difficulty: 'Fácil',
    emoji: '🍳',
    ingredients: ['Ovos Brancos', 'Queijo Mussarela', 'Tomate Italiano'],
    steps: [
      'Bata 3 ovos em uma tigela com uma pitada de sal e orégano.',
      'Aqueça uma frigideira antiaderente levemente untada em fogo médio.',
      'Despeje os ovos batidos e deixe firmar nas bordas.',
      'Adicione o queijo mussarela picado e o tomate em cubinhos no centro.',
      'Dobre ao meio, espere o queijo derreter por 2 minutos e sirva quente.'
    ]
  },
  {
    id: 'r2',
    title: 'Bolo de Bananas',
    time: '35 min',
    difficulty: 'Fácil',
    emoji: '🍌',
    ingredients: ['Bananas Prata', 'Ovos Brancos', 'Farinha de Trigo', 'Leite Integral', 'Canela em Pó'],
    steps: [
      'Amasse 3 bananas maduras com um garfo e reserve.',
      'Misture os ovos, o leite e a farinha de trigo até formar uma massa homogênea.',
      'Incorpore as bananas amassadas e polvilhe canela por cima.',
      'Asse em forma untada a 180°C por 35 minutos até dourar.'
    ]
  },
  {
    id: 'r3',
    title: 'Smoothie Cremoso de Morango e Banana',
    time: '5 min',
    difficulty: 'Fácil',
    emoji: '🥤',
    ingredients: ['Morango Fresco', 'Bananas Prata', 'Leite Integral'],
    steps: [
      'Higienize os morangos e retire as folhas.',
      'Bata no liquidificador os morangos, 1 banana picada e 300ml de leite gelado.',
      'Sirva imediatamente para aproveitar os nutrientes frescos.'
    ]
  },
  {
    id: 'r4',
    title: 'Arroz de Forno com Frango e Queijo',
    time: '25 min',
    difficulty: 'Médio',
    emoji: '🍲',
    ingredients: ['Arroz Branco', 'Peito de Frango', 'Queijo Mussarela', 'Tomate Italiano'],
    steps: [
      'Refogue o peito de frango desfiado com tomate picado.',
      'Misture com arroz branco já cozido em um refratário.',
      'Cubra com queijo mussarela e leve ao forno para gratinar por 15 minutos.'
    ]
  }
];

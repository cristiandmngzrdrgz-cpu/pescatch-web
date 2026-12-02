export const FISHING_WORDS = [
  'pesca', 'fishing', 'carrete', 'caña', 'cana', 'anzuelo', 'señuelo', 'senuelo',
  'sedal', 'spinning', 'surfcasting', 'carpfishing', 'baitcast', 'jigging', 'feeder',
  'lubina', 'trucha', 'black bass', 'lucio', 'bajo línea', 'bajo de línea', 'fluorocarbono',
  'trenza', 'vinilo', 'cucharilla', 'popper', 'stickbait', 'vadeador', 'wading',
  'guantes pesca', 'polarizadas', 'aparejos', 'bolsa pesca', 'mochila pesca',
  'shimano', 'daiwa', 'abu garcia', 'mitchell', 'penn', 'savage gear', 'berkley',
  'okuma', 'grauvell', 'caperlan', 'ryobi', 'lineaeffe', 'yuki', 'ugly stik',
  'sougayilang', 'truscend', 'bassdash', 'hellbender', 'rapala', 'shakespeare',
  'caña pescar', 'carrete spinning', 'carrete pesca', 'giratorio', 'spinnrolle',
  'cebo', 'plomo', 'plomos', 'boya', 'boyas', 'emergente', 'emerger',
  'surf casting', 'señuelos', 'anzuelos pesca', 'kit pesca',
  'caña spinning', 'caña surf', 'carrete surf',
  'angelrute', 'angelrolle',
]

export const NON_FISHING_WORDS = [
  'perro', 'perros', 'gato', 'gatos', 'mascota', 'cocina', 'jardín',
  'herramienta', 'herramientas', 'bricolaje', 'comedero perro',
  'comedero gato', 'dog ', 'cat ', 'alimentador', 'dispensador',
  'costura', 'sewing', 'maquillaje',
  'pet ', 'kitchen', 'garden', 'tool', 'tools', 'diy',
  'dog bowl', 'cat bowl', 'dog food', 'cat food',
  'alimentador gato', 'alimentador perro', 'dispensador comida',
  'food dispenser', 'caja herramientas', 'tool box', 'toolbox',
  'cuchillo cocina', 'kitchen knife', 'chef knife', 'makeup',
  // Herramientas de jardín y bricolaje: Amazon las devuelve al buscar marcas
  // de pesca poco específicas (caso real: "carrete ryobi" → tijeras de podar).
  'jardinería', 'jardineria', 'tijeras de podar', 'podadora', 'desbrozadora',
  'cortasetos', 'motoazada', 'cortacésped', 'cortacesped', 'robot cortacésped',
  'sopladora', 'motosierra', 'taladro', 'sierra circular', 'amoladora',
  'hidrolimpiadora', 'generador eléctrico', 'generador electrico', 'soldador',
  'compresor', 'atornillador', 'lijadora', 'fresadora', 'bordeadora',
  'escarificador', 'biotrituradora', '18v one+', 'one+',
  // Recambios de desbrozadora Ryobi (RLT4xxx) que se cuelan como "carrete".
  'rlt4',
  // Herramientas Ryobi que entran por la keyword de marca (caso real del 23-nov:
  // destornillador USB, cepillo para coche y maletín de brocas como "chollos").
  'destornillador', 'herrammienta', 'brocas', 'cepillo para coche', 'llaves de vaso',
  // Router de corte Ryobi que entró el 2-dic por la keyword de marca.
  'router de corte', 'router inalámbrico', 'router inalambrico',
]

export const POPULAR_BRANDS = [
  'shimano', 'daiwa', 'abu garcia', 'mitchell', 'penn',
  'shakespeare', 'okuma', 'rapala', 'savage gear', 'caperlan',
  'ryobi', 'yuki', 'lineaeffe',
]

export const PREMIUM_BRANDS = ['shimano', 'daiwa', 'okuma']

export const FISHING_BRANDS = [
  ...POPULAR_BRANDS,
  'berkley', 'grauvell', 'bassdash', 'sougayilang', 'truscend',
  'hellbender', 'mora', 'kunnan', 'vercelli',
  'beuchat', 'garbolino', 'storm', 'williamson', 'suissex',
  'ragot', 'yo-zuri',
]

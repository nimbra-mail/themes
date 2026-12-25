import { hearts } from './community.js';
import { replica } from './replica.js';
import { $, copy, sides } from './shared.js';
import { write } from './theme.js';

const theme = JSON.parse($('theme').textContent);
$('copy').addEventListener('click', () => copy($('copy'), write(theme)));
const preview = replica($('preview'));
sides(() => theme, (side) => preview.wear(theme, side))();
document.documentElement.classList.add('ready');
hearts();

import {loadFont} from '@remotion/google-fonts/Poppins';

// Single font load shared by the HTML overlay and the hologram textures.
export const font = loadFont('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']});

import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// Needed so three.js (WebGL) renders in headless Chrome.
Config.setChromiumOpenGlRenderer('angle');

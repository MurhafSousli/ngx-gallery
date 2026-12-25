import { definePreview } from '@storybook/angular-vite';
import addonDocs from '@storybook/addon-docs';
import addonA11y from '@storybook/addon-a11y';

import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import '@fontsource/material-icons';

import '#.storybook/styles.scss';
import '#glass-theme.css';
import '#animations/fade.css';
import '#animations/scale.css';
import '#animations/coverflow.css';
import '#animations/parallax.css';
import '#animations/fade-out-up.css';
import '#animations/cube.css';
import '#animations/flip.css';
import '#animations/cards.css';
import '#animations/creative.css';
import '#animations/crossfade.css';

// Import your decoupled addon parameters
import { ThemedDocsContainer, withGlobalTheme } from '#.storybook/addons/theme-addon/theme-addon-preview';

const currentPath = window.location.pathname;
const pathSegments = currentPath.split('/').filter(Boolean);
const activeFolderOnServer = pathSegments[1] || 'Local';

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  parameters: {
    // Cleanly bound parameter
    docs: { container: ThemedDocsContainer }
  },
  initialGlobals: { theme: 'dark', releaseVersion: activeFolderOnServer },
  decorators: [withGlobalTheme]
});

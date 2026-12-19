import React from 'react';
import { Button } from 'storybook/internal/components';
import { GithubIcon } from '@storybook/icons';

const REPO_URL = 'https://github.com/murhafsousli/ngx-gallery';

export const GithubLink: React.FC = () => (
  <Button
    key="github-link"
    variant="ghost"
    title="View on GitHub"
    onClick={ () => window.open(REPO_URL, '_blank', 'noopener,noreferrer') }
  >
    <GithubIcon />
  </Button>
);

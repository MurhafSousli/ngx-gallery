import React, { useEffect, useState } from 'react';
import { useGlobals } from 'storybook/manager-api';
import { Button, Select } from 'storybook/internal/components';
import { CategoryIcon } from '@storybook/icons';
import { buildVersionItems, ManifestEntry, VersionItem } from './versions-builder';


const activeFolderOnServer = window.location.pathname.split('/')[2] || 'latest';
const isLocalhost = window.location.hostname === 'localhost';
const repoName = 'ngx-gallery';
// Deployed at /ngx-gallery/<version>/, while the manifest lives at /ngx-gallery/versions.json
const versionsUrl = '../versions.json';

export const VersionSwitcher: React.FC = () => {
  const [globals, updateGlobals] = useGlobals();
  const [versions, setVersions] = useState<VersionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const currentValue = globals['releaseVersion'] || activeFolderOnServer;

  useEffect(() => {
    fetch(versionsUrl)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${ r.status }`);
        return r.json();
      })
      .then((manifest: ManifestEntry[]) => {
        const items: VersionItem[] = Array.isArray(manifest) ? buildVersionItems(manifest) : [];
        setVersions(
          items.length > 0
            ? items
            : [{ version: activeFolderOnServer, title: isLocalhost ? 'Local' : activeFolderOnServer }]
        );
      })
      .catch(() => {
        setVersions([{ version: activeFolderOnServer, title: isLocalhost ? 'Local' : activeFolderOnServer }]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (item: VersionItem) => {
    updateGlobals({ releaseVersion: item.version });
    if (!isLocalhost) {
      window.top!.location.href = `/${ repoName }/${ item.version }/`;
    }
  };

  const selectedItem = versions.find((v) => v.version === currentValue) || versions[0];

  if (loading) {
    return (
      <Button
        ariaLabel="Documentation version"
        title="Switch documentation version"
        variant="ghost"
        padding="small"
        disabled
      >
        <CategoryIcon />
        <span style={{ marginLeft: 6, fontSize: 12, fontWeight: 500, fontFamily: 'sans-serif', textTransform: 'capitalize' }}>
          Loading…
        </span>
      </Button>
    );
  }

  return (
    <Select
      key={currentValue}
      ariaLabel="Documentation version"
      title="Switch documentation version"
      size="small"
      padding="small"
      icon={<CategoryIcon />}
      options={versions.map((item) => ({
        value: item.version,
        title: item.version,
        children: item.title,
        aside: item.right,
      }))}
      defaultOptions={currentValue}
      onSelect={(value) => {
        const item = versions.find((version) => version.version === value);
        if (item) handleSelect(item);
      }}
    >
      {selectedItem?.version}
    </Select>
  );
};

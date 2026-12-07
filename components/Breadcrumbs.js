'use client';

export default function Breadcrumbs({ space, path, q, onNavigate }) {
  const crumbs = path ? path.split('/').filter(Boolean) : [];
  const spaceLabel = space === 'public' ? 'Public files' : 'Private files';

  if (!crumbs.length && !q) {
    return (
      <nav className="breadcrumbs t-mono-sm" aria-label="Breadcrumb">
        <span>archive</span>
        <span aria-hidden="true">/</span>
        <span className="crumb-current">{space}</span>
      </nav>
    );
  }

  if (q && !crumbs.length) {
    return (
      <nav className="breadcrumbs t-mono-sm" aria-label="Breadcrumb">
        <a onClick={() => onNavigate('')} className="crumb-link">archive</a>
        <span aria-hidden="true">/</span>
        <a onClick={() => onNavigate('')} className="crumb-link">{space}</a>
        <span aria-hidden="true">/</span>
        <span className="crumb-current">search</span>
      </nav>
    );
  }

  return (
    <nav className="breadcrumbs t-mono-sm" aria-label="Breadcrumb">
      <a onClick={() => onNavigate('')} className="crumb-link">{spaceLabel}</a>
      {crumbs.map((c, i) => {
        const target = crumbs.slice(0, i + 1).join('/');
        const isLast = i === crumbs.length - 1 && !q;
        return (
          <span key={target} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span aria-hidden="true">/</span>
            {isLast ? (
              <span className="crumb-current">{c}</span>
            ) : (
              <a onClick={() => onNavigate(target)} className="crumb-link">{c}</a>
            )}
          </span>
        );
      })}
      {q && (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span aria-hidden="true">/</span>
          <span className="crumb-current">search</span>
        </span>
      )}
    </nav>
  );
}

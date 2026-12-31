import React from 'react';

export function NotebookProject({ item, index, side, renderScale = 1 }: any) {
  const scale = renderScale;

  if (side === 'left') {
    return (
      <div
        className="notebook-project"
        data-project={item.id}
        data-side="left"
        style={{ width: 600 * scale, height: 750 * scale } as React.CSSProperties}
      >
        <div style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: `${24 * scale}px`,
          boxSizing: 'border-box',
        }}>
          <img
            src={item.visual}
            alt={item.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              borderRadius: `${8 * scale}px`,
            }}
          />
        </div>
      </div>
    );
  }

  // Right page: title + description
  return (
    <div
      className="notebook-project"
      data-project={item.id}
      data-side="right"
      style={{ width: 600 * scale, height: 750 * scale } as React.CSSProperties}
    >
      <div style={{
        width: '100%',
        height: '100%',
        padding: `${40 * scale}px ${36 * scale}px`,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: `${20 * scale}px`,
        overflowY: 'hidden',
      }}>
        <h2 style={{
          fontSize: `${22 * scale}px`,
          lineHeight: 1.3,
          color: '#54311d',
          fontFamily: 'inherit',
          fontWeight: 700,
          margin: 0,
        }}>
          {item.title}
        </h2>
        <p style={{
          fontSize: `${14.5 * scale}px`,
          lineHeight: 1.65,
          color: '#54311d',
          margin: 0,
          flex: 1,
          overflowY: 'hidden',
        }}>
          {item.description}
        </p>
      </div>
    </div>
  );
}

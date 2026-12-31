import React from 'react';

export const receiptBarcodeText = 'Have a nice day!';

const BARS: [number, number][] = [
  [0, 4], [6, 2], [12, 2], [22, 4], [32, 2], [36, 2], [44, 2], [50, 2],
  [54, 4], [66, 8], [76, 2], [82, 2], [88, 2], [92, 4], [100, 2], [110, 4],
  [116, 4], [124, 4], [132, 2], [138, 2], [142, 4], [154, 4], [160, 4], [168, 4],
  [176, 4], [188, 2], [192, 2], [198, 2], [208, 4], [214, 2], [220, 2], [230, 2],
  [234, 4], [242, 2], [246, 4], [254, 2], [264, 4], [270, 4], [278, 4], [286, 2],
  [296, 2], [302, 4], [308, 2], [314, 2], [318, 4], [330, 4], [336, 4], [342, 8],
  [352, 4], [360, 4], [366, 4], [374, 4], [380, 2], [388, 6], [396, 4], [406, 6],
  [414, 2], [418, 4],
];

export function ReceiptBarcode() {
  return (
    <svg
      className="receipt-barcode"
      role="img"
      aria-label={`条形码：${receiptBarcodeText}`}
      preserveAspectRatio="none"
      viewBox="0 0 462 104"
    >
      <rect x={0} y={0} width={462} height={104} fill="transparent" />
      <g transform="translate(20, 20)" fill="#161510">
        {BARS.map(([x, w]) => (
          <rect key={x} x={x} y={0} width={w} height={64} />
        ))}
      </g>
    </svg>
  );
}

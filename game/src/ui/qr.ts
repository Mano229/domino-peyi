import qrcode from 'qrcode-generator';

/** QR code en SVG (pour rejoindre une table en le scannant avec un autre téléphone). */
export function qrSVG(text: string, cell = 4): string {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  return q.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
}

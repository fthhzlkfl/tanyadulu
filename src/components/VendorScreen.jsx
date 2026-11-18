import { useRef, useState } from 'react';
import { useDialog } from '../lib/useDialog.js';
import { IconClose } from './Icons.jsx';

const SHOW_FIRST = 3;

/**
 * Big-text screen to read aloud or show to the seller.
 * `asks` arrive sorted most-dangerous first (allergies, then diet, then health),
 * so the top 3 always include the allergy statements.
 */
export default function VendorScreen({ asks, dishName, onClose }) {
  const [showAll, setShowAll] = useState(false);
  const firstRef = useRef(null);
  const ref = useDialog(onClose, firstRef);
  const visible = showAll ? asks : asks.slice(0, SHOW_FIRST);
  const hidden = asks.length - visible.length;

  return (
    <div className="vendor" role="dialog" aria-modal="true" aria-label={`Questions for the vendor about ${dishName}`} ref={ref}>
      <button type="button" className="btn ghost vendor-close" onClick={onClose}>
        <IconClose size={18} /> Close
      </button>
      <p className="vendor-hint">Show this screen to the seller, or read it aloud.</p>
      <p className="vendor-hello" lang="ms">Maaf, boleh saya tanya?</p>
      <p className="vendor-en">Excuse me, may I ask? ({dishName})</p>
      <ol className="vendor-list">
        {visible.map((a, i) => (
          <li key={a.ms}>
            <p className="vendor-ms" lang="ms" tabIndex={i === 0 ? -1 : undefined} ref={i === 0 ? firstRef : undefined}>
              {a.ms}
            </p>
            <p className="vendor-en">{a.en}</p>
          </li>
        ))}
      </ol>
      {hidden > 0 && (
        <button type="button" className="btn ghost vendor-more" onClick={() => setShowAll(true)}>
          More questions ({hidden})
        </button>
      )}
      <p className="vendor-hello" lang="ms">Terima kasih!</p>
    </div>
  );
}

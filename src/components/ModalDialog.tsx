import React, { useCallback, useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

let cachedSupportsDisplayTransition: boolean | undefined;
function supportsNativeTopLayerExit(): boolean {
  if (typeof window === 'undefined' || !document.body) return false;
  if (!window.CSS?.supports?.('overlay', 'auto')) return false;
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete')) {
    cachedSupportsDisplayTransition = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'w-[min(94vw,800px)]',
  children,
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutside = useRef(false);

  const animatedClose = useCallback(async () => {
    const dialog = ref.current;
    if (!dialog || !dialog.open) return;

    if (!supportsNativeTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const anims = dialog.getAnimations({ subtree: true });
      if (anims.length > 0) {
        await Promise.race([
          Promise.allSettled(anims.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 280)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.removeAttribute('data-closing');
      dialog.showModal();
    } else if (!open && dialog.open) {
      void animatedClose();
    }
  }, [open, animatedClose]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = ref.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`ranum-dialog ${maxWidthClass}`}
      onCancel={(e) => {
        e.preventDefault();
        void animatedClose();
      }}
      onClose={() => {
        if (ref.current) ref.current.returnValue = '';
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutside.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutside.current && isOutside(e)) {
          void animatedClose();
        }
      }}
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#F3E9E1] bg-[#FFFDFB]/95 px-6 py-4 backdrop-blur-sm">
        <div>
          <h1 id={titleId} className="font-editorial text-2xl font-semibold text-[#3A2623]">
            {title}
          </h1>
          {subtitle && <p className="mt-0.5 text-xs text-[#7A655E]">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => void animatedClose()}
          aria-label="Tutup dialog"
          className="ranum-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EADCD1] bg-white text-[#3A2623] hover:border-[#B86B78] hover:bg-[#FCF3F5] hover:text-[#B86B78]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
};

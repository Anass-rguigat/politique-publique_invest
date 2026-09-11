import { useLayoutEffect, useRef, useState } from "react";

const DEFAULT_DESKTOP_WIDTH = 1280;

/**
 * Renders children at a fixed desktop width, scaled down to fit the CMS preview column.
 */
export default function DesktopPreviewFrame({ children, desktopWidth = DEFAULT_DESKTOP_WIDTH }) {
  const shellRef = useRef(null);
  const viewportRef = useRef(null);
  const [scale, setScale] = useState(0.5);
  const [shellHeight, setShellHeight] = useState(360);

  useLayoutEffect(() => {
    const shell = shellRef.current;
    const viewport = viewportRef.current;
    if (!shell || !viewport) return undefined;

    const update = () => {
      const shellW = shell.clientWidth;
      const nextScale = shellW > 0 ? Math.min(1, shellW / desktopWidth) : 0.5;
      setScale(nextScale);
      setShellHeight(Math.ceil(viewport.offsetHeight * nextScale));
    };

    update();
    const roShell = new ResizeObserver(update);
    const roViewport = new ResizeObserver(update);
    roShell.observe(shell);
    roViewport.observe(viewport);
    return () => {
      roShell.disconnect();
      roViewport.disconnect();
    };
  }, [desktopWidth, children]);

  return (
    <div ref={shellRef} className="cms-desktop-preview-shell" style={{ height: shellHeight }}>
      <div
        ref={viewportRef}
        className="cms-desktop-preview-viewport"
        style={{
          width: desktopWidth,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        {children}
      </div>
    </div>
  );
}

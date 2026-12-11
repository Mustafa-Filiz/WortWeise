import { createRoot, type Root } from "react-dom/client";
import { createShadowRootUi } from "wxt/utils/content-script-ui/shadow-root";
import { SelectionPopup } from "../../src/features/lookup/components/selection-popup";
import "./style.css";

type SelectionSnapshot = {
  text: string;
  rect: DOMRect;
};

export default defineContentScript({
  matches: ["<all_urls>"],
  cssInjectionMode: "ui",

  async main(ctx) {
    let root: Root | undefined;
    let shadowHost: HTMLElement | undefined;
    let popupAnchor: HTMLElement | undefined;
    let isMounted = false;
    let lastSelection: SelectionSnapshot | null = null;

    const ui = await createShadowRootUi(ctx, {
      name: "wortweise-lookup",
      position: "inline",
      anchor: "body",
      append: "last",
      isolateEvents: true,

      onMount(container, _shadowRoot, host) {
        shadowHost = host;

        // Konumlandırma host'ta değil, shadow root içindeki wrapper'da yapılır.
        // WXT'nin `:host { all: initial !important }` reset'i host'un inline
        // stillerini ezdiği için host'a verilen position/top/left işlemiyordu.
        const anchor = document.createElement("div");
        Object.assign(anchor.style, {
          position: "fixed",
          top: "0px",
          left: "0px",
          zIndex: "2147483647",
        });
        container.append(anchor);

        popupAnchor = anchor;
        root = createRoot(anchor);
        isMounted = true;

        return root;
      },

      onRemove(mountedRoot) {
        mountedRoot?.unmount();
        root = undefined;
        shadowHost = undefined;
        popupAnchor = undefined;
        lastSelection = null;
        isMounted = false;
      },
    });

    function closePopup() {
      if (isMounted) {
        ui.remove();
      }
    }

    function readSelection(): SelectionSnapshot | null {
      const selection = window.getSelection();
      const text = selection?.toString().trim() ?? "";

      if (!text || !selection || selection.rangeCount === 0) {
        return null;
      }

      const rect = selection.getRangeAt(0).getBoundingClientRect();

      if (!rect.width || !rect.height) {
        return null;
      }

      return { text, rect };
    }

    function rememberSelection() {
      const snapshot = readSelection();

      if (snapshot) {
        lastSelection = snapshot;
      }
    }

    function showPopup(text: string, rect: DOMRect) {
      if (!isMounted) {
        ui.mount();
      }

      if (!popupAnchor || !root) {
        return;
      }

      const popupWidth = 360;
      const popupHeight = 280;
      const margin = 8;

      const left = Math.max(
        margin,
        Math.min(rect.left, window.innerWidth - popupWidth - margin),
      );

      const belowTop = rect.bottom + margin;
      const top =
        belowTop + popupHeight <= window.innerHeight
          ? belowTop
          : Math.max(margin, rect.top - popupHeight - margin);

      popupAnchor.style.left = `${left}px`;
      popupAnchor.style.top = `${top}px`;

      root.render(
        <SelectionPopup key={text} selectedText={text} onClose={closePopup} />,
      );
    }

    function isInsidePopup(event: Event) {
      return shadowHost ? event.composedPath().includes(shadowHost) : false;
    }

    function handleMouseDown(event: MouseEvent) {
      if (isInsidePopup(event)) {
        return;
      }

      lastSelection = null;
    }

    function handleSelectionEvent(event: Event) {
      if (isInsidePopup(event)) {
        return;
      }

      const snapshot = readSelection() ?? lastSelection;
      lastSelection = null;

      if (!snapshot) {
        closePopup();
        return;
      }

      requestAnimationFrame(() => {
        showPopup(snapshot.text, snapshot.rect);
      });
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closePopup();
        return;
      }

      handleSelectionEvent(event);
    }

    function handleScroll() {
      closePopup();
    }

    document.addEventListener("mousedown", handleMouseDown, true);
    document.addEventListener("selectionchange", rememberSelection);
    document.addEventListener("mouseup", handleSelectionEvent, true);
    document.addEventListener("keyup", handleKeyUp, true);
    window.addEventListener("scroll", handleScroll);

    ctx.onInvalidated(() => {
      document.removeEventListener("mousedown", handleMouseDown, true);
      document.removeEventListener("selectionchange", rememberSelection);
      document.removeEventListener("mouseup", handleSelectionEvent, true);
      document.removeEventListener("keyup", handleKeyUp, true);
      window.removeEventListener("scroll", handleScroll);
      closePopup();
    });
  },
});

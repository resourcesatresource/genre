import { useCallback, useEffect, useRef } from "react";
import Button from "../button";

/**
 * @param {{
 *   isVisible?: boolean,
 *   setIsVisible?: (visible: boolean) => void,
 *   onSave?: () => void,
 *   title?: string,
 *   showFooter?: boolean,
 *   isLoading?: boolean,
 *   disabled?: boolean,
 *   children?: React.ReactNode,
 * }} props
 */
const Modal = ({
  isVisible = false,
  setIsVisible = /** @type {(visible: boolean) => void} */ (() => {}),
  onSave = () => {},
  title = "",
  showFooter = false,
  isLoading = false,
  disabled = false,
  children = null,
}) => {
  const modalBodyRef = useRef(null);

  const close = useCallback(() => {
    if (!isLoading) {
      setIsVisible(false);
    }
  }, [isLoading, setIsVisible]);

  useEffect(() => {
    if (!isVisible) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        close();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible, close]);

  const handleFocusCapture = (event) => {
    const target = event.target;
    if (
      !(
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      )
    ) {
      return;
    }

    const scrollTarget = () => {
      if (typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    };

    requestAnimationFrame(scrollTarget);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", scrollTarget, {
        once: true,
      });
    }
  };

  return (
    <>
      {isVisible && (
        <div
          className="modal fade show"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{
            display: "block",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            height: "100dvh",
          }}
          onFocusCapture={handleFocusCapture}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              close();
            }
          }}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
            style={{ maxHeight: "calc(100dvh - 1.5rem)" }}
            role="document"
          >
            <div className="modal-content">
              {title && (
                <div className="modal-header">
                  <h5 className="modal-title">{title}</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={close}
                  ></button>
                </div>
              )}
              <div
                ref={modalBodyRef}
                className="modal-body"
                style={{ overscrollBehavior: "contain" }}
              >
                {children}
              </div>
              {showFooter && (
                <div className="modal-footer">
                  <Button
                    mode="secondary"
                    icon="close"
                    onClick={close}
                    disabled={isLoading}
                  >
                    Close
                  </Button>
                  <Button
                    icon="paper-plane"
                    isLoading={isLoading}
                    onClick={onSave}
                    disabled={disabled || isLoading}
                  >
                    Save changes
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Modal;

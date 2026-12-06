import { useEffect, useRef, useState } from "react";
import axios from "axios";
import configs from "../../configs";
import { GET_GENRE } from "../../constants/api-endpoints";
import { getConnectProfileUrl } from "../../helpers/utils";
import "./genre-details-sheet.css";

type Genre = { _id: string; authorId?: string; authorName?: string };
type GenreDetail = { name: string; author: string };

const GenreDetailsSheet = ({ genre, onClose }: { genre: Genre; onClose: () => void }) => {
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ loading: boolean; data: GenreDetail | null; error: boolean }>({ loading: true, data: null, error: false });

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Tab") {
        const controls = [...(dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [])];
        if (!controls.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); previousFocus?.focus(); };
  }, [onClose]);

  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, data: null, error: false });
    axios.get(`${configs.API_BASE_URL}${GET_GENRE.replace(":id", encodeURIComponent(genre._id))}`, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setState({ loading: false, data, error: false }); })
      .catch((error) => { if (!axios.isCancel(error)) setState({ loading: false, data: null, error: true }); });
    return () => controller.abort();
  }, [genre._id, attempt]);

  return (
    <div className="genre-sheet-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} className="genre-sheet" role="dialog" aria-modal="true" aria-labelledby="genre-sheet-title">
        <header className="genre-sheet-header">
          <h2 id="genre-sheet-title" className="h5 mb-0">Genre details</h2>
          <button ref={closeRef} type="button" className="btn-close" aria-label="Close genre details" onClick={onClose} />
        </header>
        <div className="genre-sheet-body">
          {state.loading && <p role="status">Loading genre details…</p>}
          {state.error && <div role="alert"><p>Unable to load genre details. It may have been removed.</p><button type="button" className="btn btn-outline-primary" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div>}
          {state.data && <dl className="mb-0"><dt>Genre</dt><dd className="text-break">{state.data.name}</dd><dt>Author</dt><dd className="mb-0 text-break">{genre.authorId && genre.authorId === state.data.author ? <a href={getConnectProfileUrl(genre.authorId)}>{genre.authorName || "Visit profile"}</a> : "Unavailable"}</dd></dl>}
        </div>
      </section>
    </div>
  );
};

export default GenreDetailsSheet;

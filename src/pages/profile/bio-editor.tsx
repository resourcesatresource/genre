import { useEffect, useState } from "react";
import axios from "axios";
import configs from "../../configs";
import { GET_CONNECTIONS, PATCH_CUSTOMER_PROFILE } from "../../constants/api-endpoints";
import { useAuthContext } from "../../store";

export default function BioEditor({ userId }: { userId: string }) {
  const { authToken } = useAuthContext();
  const [bio, setBio] = useState("");
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    axios.get(`${configs.API_BASE_URL}${GET_CONNECTIONS.replace(":id", encodeURIComponent(userId))}`, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) { if (!data[0]) throw new Error(); setBio(data[0].bio || ""); setSaved(data[0].bio || ""); } })
      .catch((err) => { if (!axios.isCancel(err)) setError("Unable to load your bio."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [userId, attempt]);
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); if (!authToken || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await axios.patch(`${configs.API_BASE_URL}${PATCH_CUSTOMER_PROFILE}`, { bio }, { headers: { "x-auth-token": authToken } });
      setSaved(bio); setMessage("Bio saved.");
    } catch { setError("Unable to save your bio. Please try again."); }
    finally { setSaving(false); }
  };
  return <section className="bg-light-subtle border rounded-2 p-3 mb-2"><h2 className="h6">Public bio</h2>{loading ? <p role="status">Loading bio…</p> : <form onSubmit={save}><label htmlFor="profile-bio" className="form-label">Tell visitors a little about yourself.</label><textarea id="profile-bio" className="form-control" rows={4} maxLength={500} value={bio} disabled={saving || error === "Unable to load your bio."} onChange={(event) => { setBio(event.target.value); setMessage(""); }} /><div className="text-body-secondary small mb-2">{bio.length}/500</div><button type="submit" className="btn btn-primary" disabled={saving || bio === saved || error === "Unable to load your bio."}>{saving ? "Saving…" : "Save bio"}</button></form>}{error && <div role="alert" className="text-danger mt-2">{error} {error === "Unable to load your bio." && <button type="button" className="btn btn-link" onClick={() => setAttempt((value) => value + 1)}>Retry</button>}</div>}{message && <p role="status" className="mt-2 mb-0">{message}</p>}</section>;
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import lodash from "lodash";

import { usePost } from "../hooks/use-https";
import { POST_GENRES } from "../constants/api-endpoints";
import { useToast } from "../hooks/use-toast";
import Button from "../ui/button";
import Card from "../ui/card";
import ErrorView from "../components/ErrorView";
import { GENRE_CHARACTER_LIMIT } from "../constants";
import { validateGenreName } from "../helpers/validation";
import { STRINGS } from "../pages/home/helpers";

function CreateGenre() {
  const [name, setName] = useState("");
  const [validationError, setValidationError] = useState("");
  const navigate = useNavigate();
  const { openToast } = useToast();

  const { error, loading, execute, success } = usePost(POST_GENRES, {
    sendAuthToken: true,
    lazy: true,
  });

  const validate = (nextName) =>
    validateGenreName(
      nextName,
      STRINGS.errors.genreEmpty,
      STRINGS.errors.genreLengthRequirement
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldError = validate(name);
    setValidationError(fieldError);
    if (fieldError) {
      return;
    }

    const genreName = lodash.capitalize(name.trim());
    execute(POST_GENRES, { name: genreName });
  };

  useEffect(() => {
    if (success) {
      openToast(`${name.trim()} added`, "success");
      navigate("/");
    }
  }, [success, name, openToast, navigate]);

  return (
    <div className="mx-3">
      <Card padding="xl" radius="lg" marginTop="xl" marginBottom="xl">
        <div className="text-center">
          <h1>Add movies genres to the list</h1>
        </div>
        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="form-row mb-4">
            <label htmlFor="genre" className="form-label">
              Genre Name:
            </label>
            <input
              type="text"
              name="name"
              id="genre"
              maxLength={GENRE_CHARACTER_LIMIT.max}
              onChange={(e) => {
                setName(e.target.value);
                if (validationError) {
                  setValidationError("");
                }
              }}
              onBlur={() => setValidationError(validate(name))}
              value={name}
              className={`form-control ${validationError ? "is-invalid" : ""}`}
              aria-invalid={Boolean(validationError)}
              required
            />
            {validationError && (
              <div className="invalid-feedback d-block" role="alert">
                {validationError}
              </div>
            )}
            <ErrorView mode="danger" error={error ?? undefined} />
          </div>
          <div className="form-row">
            <Button
              type="submit"
              icon="paper-plane"
              disabled={loading}
              isLoading={loading}
            >
              Submit
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default CreateGenre;

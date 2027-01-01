import { useId, useState } from "react";
import Icon from "../icon";

/**
 * @param {{
 *   id?: string,
 *   name?: string,
 *   value?: string,
 *   label?: string,
 *   type?: string,
 *   onChange?: (value: string) => void,
 *   required?: boolean,
 *   onBlur?: () => void,
 *   error?: string,
 *   placeholder?: string,
 *   autoComplete?: string,
 *   maxLength?: number,
 *   showPasswordToggle?: boolean,
 *   inputMode?: import("react").HTMLAttributes<HTMLInputElement>["inputMode"],
 *   pattern?: string,
 *   autoFocus?: boolean,
 *   minLength?: number,
 *   disabled?: boolean,
 * }} props
 */
const InputText = ({
  id = undefined,
  name = undefined,
  value = "",
  label = "",
  type = "text",
  onChange = /** @type {(value: string) => void} */ (() => {}),
  required = false,
  onBlur = () => {},
  error = "",
  placeholder = "",
  autoComplete = undefined,
  maxLength = undefined,
  showPasswordToggle = false,
  inputMode = undefined,
  pattern = undefined,
  autoFocus = false,
  minLength = undefined,
  disabled = false,
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPasswordField = type === "password";
  const resolvedType =
    isPasswordField && showPasswordToggle && isPasswordVisible ? "text" : type;

  const inputElement = (
    <input
      type={resolvedType}
      name={name || inputId}
      id={inputId}
      onChange={(e) => onChange?.(e.target.value)}
      value={value}
      className={`form-control ${error ? "is-invalid" : ""}`}
      required={required}
      placeholder={placeholder}
      autoComplete={autoComplete}
      maxLength={maxLength}
      minLength={minLength}
      inputMode={inputMode}
      pattern={pattern}
      autoFocus={autoFocus}
      disabled={disabled}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? errorId : undefined}
      onBlur={onBlur}
    />
  );

  return (
    <div className="form-row mb-3">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
        </label>
      )}
      {isPasswordField && showPasswordToggle ? (
        <div className="input-group has-validation">
          {inputElement}
          <button
            className="btn border border-secondary-subtle"
            type="button"
            disabled={disabled}
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
            onClick={() => setIsPasswordVisible((prev) => !prev)}
          >
            <Icon
              type="solid"
              name={isPasswordVisible ? "eye-slash" : "eye"}
            />
          </button>
          {error && (
            <div id={errorId} className="invalid-feedback d-block" role="alert">
              {error}
            </div>
          )}
        </div>
      ) : (
        <>
          {inputElement}
          {error && (
            <div id={errorId} className="invalid-feedback d-block" role="alert">
              {error}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default InputText;
